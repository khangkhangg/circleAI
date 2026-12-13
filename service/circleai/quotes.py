import re
import unicodedata


def words(text):
    return re.findall(r"\w+", unicodedata.normalize("NFC", text).casefold())


def contains(text, phrase):
    wanted = words(phrase)
    return bool(wanted) and f" {' '.join(wanted)} " in f" {' '.join(words(text))} "


def find_segment(quote, speaker, time, segments):
    # shortcut: a quote must sit inside one segment, join neighbours if the speech model splits sentences
    for seg in segments:
        if seg.speaker == speaker and seg.start <= time <= seg.end and contains(seg.text, quote):
            return seg
    return None
