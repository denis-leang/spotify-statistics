import json
import logging
import os
import sys
import time
from datetime import datetime, timezone

import requests

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

SPOTIFY_CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID")
SPOTIFY_CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET")
LASTFM_API_KEY = os.getenv("LASTFM_API_KEY")
LASTFM_USERNAME = os.getenv("LASTFM_USERNAME")

SPOTIFY_DATA_PATH = "public/data/spotify_data.json"
UNRESOLVED_TRACKS_PATH = "data/unresolved_tracks.json"
LASTFM_API_URL = "https://ws.audioscrobbler.com/2.0/"
LASTFM_PAGE_SIZE = 200
REQUEST_TIMEOUT_SECONDS = 30
LASTFM_LOOKUP_DELAY_SECONDS = 0.25
MAX_LOOKUPS_PER_RUN = 500
TIMESTAMP_FORMAT = "%Y-%m-%dT%H:%M:%SZ"


class LastFmError(RuntimeError):
    pass


def track_key(track_name, artist_name):
    return ((track_name or "").casefold().strip(), (artist_name or "").casefold().strip())


def load_plays():
    with open(SPOTIFY_DATA_PATH, encoding="utf-8") as file:
        return json.load(file)


def write_json(path, data, **options):
    directory = os.path.dirname(path)
    os.makedirs(directory, exist_ok=True)
    temporary_path = f"{path}.tmp"
    with open(temporary_path, "w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, **options)
        if options.get("indent") is not None:
            file.write("\n")
    os.replace(temporary_path, path)


def save_plays(plays):
    write_json(SPOTIFY_DATA_PATH, plays, separators=(",", ":"))


def load_unresolved_tracks():
    try:
        with open(UNRESOLVED_TRACKS_PATH, encoding="utf-8") as file:
            return {tuple(key) for key in json.load(file)}
    except FileNotFoundError:
        return set()


def save_unresolved_tracks(keys):
    write_json(UNRESOLVED_TRACKS_PATH, sorted(list(key) for key in keys), indent=1)


def build_track_cache(plays):
    cache = {}
    for play in plays:
        if play.get("duration") and not play.get("skipped"):
            cache[track_key(play["track_name"], play["artist_name"])] = {
                "duration": play["duration"],
                "spotify_track_uri": play.get("spotify_track_uri") or "",
            }
    return cache


def lastfm_get(params):
    response = requests.get(
        LASTFM_API_URL,
        params={"api_key": LASTFM_API_KEY, "format": "json", **params},
        timeout=REQUEST_TIMEOUT_SECONDS,
    )
    if response.status_code != 200:
        raise LastFmError(f"Last.fm returned HTTP {response.status_code}: {response.text[:200]}")
    data = response.json()
    if "error" in data:
        raise LastFmError(f"Last.fm error {data['error']}: {data.get('message')}")
    return data


def get_lastfm_scrobbles(start_timestamp):
    logging.info(f"Fetching Last.fm scrobbles from timestamp {start_timestamp}")
    scrobbles = []
    page = 1
    total_pages = 1

    while page <= total_pages:
        data = lastfm_get({
            "method": "user.getrecenttracks",
            "user": LASTFM_USERNAME,
            "limit": LASTFM_PAGE_SIZE,
            "page": page,
            "from": start_timestamp,
        })
        recent_tracks = data.get("recenttracks", {})
        tracks = recent_tracks.get("track", [])
        if isinstance(tracks, dict):
            tracks = [tracks]
        scrobbles.extend(tracks)
        total_pages = int(recent_tracks.get("@attr", {}).get("totalPages", 1))
        logging.info(f"Fetched page {page} of {total_pages} from Last.fm")
        page += 1

    logging.info(f"Total scrobbles fetched: {len(scrobbles)}")
    return scrobbles


def to_plays(scrobbles):
    plays = []
    seen = set()
    for scrobble in scrobbles:
        if "date" not in scrobble:
            continue
        identity = (scrobble["date"]["uts"], scrobble["name"], scrobble["artist"]["#text"])
        if identity in seen:
            continue
        seen.add(identity)
        played_at = datetime.fromtimestamp(int(scrobble["date"]["uts"]), tz=timezone.utc)
        plays.append({
            "timestamp": played_at.strftime(TIMESTAMP_FORMAT),
            "duration": 0,
            "track_name": scrobble["name"],
            "artist_name": scrobble["artist"]["#text"],
            "album_name": scrobble["album"]["#text"],
            "spotify_track_uri": "",
            "skipped": False,
        })
    plays.sort(key=lambda play: play["timestamp"])
    return plays


class SpotifyClient:
    def __init__(self):
        self.token = None
        self.last_search_answered = False
        self.configured = bool(SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET)
        self.enabled = self.configured
        if not self.enabled:
            logging.warning("Spotify credentials are missing. Spotify lookups are disabled.")
            return
        try:
            response = requests.post(
                "https://accounts.spotify.com/api/token",
                data={
                    "grant_type": "client_credentials",
                    "client_id": SPOTIFY_CLIENT_ID,
                    "client_secret": SPOTIFY_CLIENT_SECRET,
                },
                timeout=REQUEST_TIMEOUT_SECONDS,
            )
        except requests.RequestException as error:
            self.disable(f"token request failed: {error}")
            return
        if response.status_code == 200:
            self.token = response.json()["access_token"]
        else:
            self.disable(f"token request returned HTTP {response.status_code}")

    def disable(self, reason):
        logging.error(f"Spotify lookups are disabled for this run: {reason}")
        self.enabled = False

    def search(self, track_name, artist_name):
        self.last_search_answered = False
        if not self.enabled:
            return None
        try:
            response = requests.get(
                "https://api.spotify.com/v1/search",
                headers={"Authorization": f"Bearer {self.token}"},
                params={"q": f"track:{track_name} artist:{artist_name}", "type": "track", "limit": 1},
                timeout=REQUEST_TIMEOUT_SECONDS,
            )
        except requests.RequestException as error:
            self.disable(f"search failed: {error}")
            return None
        if response.status_code in (401, 403, 429):
            self.disable(f"search returned HTTP {response.status_code}")
            return None
        if response.status_code != 200:
            logging.warning(f"Spotify search returned HTTP {response.status_code} for {track_name} by {artist_name}")
            return None
        self.last_search_answered = True
        items = response.json().get("tracks", {}).get("items", [])
        if not items:
            logging.info(f"Track not found on Spotify: {track_name} by {artist_name}")
            return None
        track = items[0]
        return {
            "duration": track["duration_ms"],
            "spotify_track_uri": track["uri"],
            "track_name": track["name"],
            "artist_name": track["artists"][0]["name"],
            "album_name": track["album"]["name"],
        }


def get_lastfm_duration(track_name, artist_name):
    time.sleep(LASTFM_LOOKUP_DELAY_SECONDS)
    try:
        data = lastfm_get({"method": "track.getInfo", "track": track_name, "artist": artist_name, "autocorrect": 1})
    except (LastFmError, requests.RequestException) as error:
        logging.warning(f"Last.fm track.getInfo failed for {track_name} by {artist_name}: {error}")
        return None
    return int(data.get("track", {}).get("duration") or 0)


class DurationResolver:
    def __init__(self, cache, spotify, unresolved):
        self.cache = cache
        self.spotify = spotify
        self.unresolved = unresolved
        self.lookups = 0

    def resolve(self, play):
        key = track_key(play["track_name"], play["artist_name"])
        if key in self.cache:
            play.update(self.cache[key])
            return True
        if key in self.unresolved or self.lookups >= MAX_LOOKUPS_PER_RUN:
            return False

        self.lookups += 1
        spotify_track = self.spotify.search(play["track_name"], play["artist_name"])
        if spotify_track:
            play.update(spotify_track)
        else:
            lastfm_duration = get_lastfm_duration(play["track_name"], play["artist_name"])
            play["duration"] = lastfm_duration or 0
            if lastfm_duration == 0 and (self.spotify.last_search_answered or not self.spotify.configured):
                self.unresolved.add(key)

        if not play["duration"]:
            return False
        self.cache[key] = {"duration": play["duration"], "spotify_track_uri": play["spotify_track_uri"]}
        return True


def fetch_new_plays(plays):
    last_played_at = datetime.strptime(plays[-1]["timestamp"], TIMESTAMP_FORMAT).replace(tzinfo=timezone.utc)
    try:
        return to_plays(get_lastfm_scrobbles(int(last_played_at.timestamp()) + 1))
    except (LastFmError, requests.RequestException) as error:
        logging.error(f"Cannot fetch scrobbles, so no new plays are added: {error}")
        return None


def main():
    logging.info(f"Loading listening data from {SPOTIFY_DATA_PATH}")
    plays = load_plays()
    new_plays = fetch_new_plays(plays)
    added = new_plays or []

    missing = [play for play in added + plays if not play.get("duration")]
    filled = 0
    if missing:
        unresolved = load_unresolved_tracks()
        known_unresolved = len(unresolved)
        resolver = DurationResolver(build_track_cache(plays), SpotifyClient(), unresolved)
        filled = sum(1 for play in missing if resolver.resolve(play))
        logging.info(f"Found the duration of {filled} of {len(missing)} plays with {resolver.lookups} remote lookups")
        if len(unresolved) != known_unresolved:
            save_unresolved_tracks(unresolved)
            logging.info(f"{len(unresolved)} tracks have no known duration and are not looked up again")

    logging.info(f"New plays: {len(added)}")
    if new_plays is None and not filled:
        sys.exit(1)
    if not added and not filled:
        logging.info("Data is unchanged")
        return

    save_plays(plays + added)
    logging.info("Data updated successfully")


if __name__ == "__main__":
    main()
