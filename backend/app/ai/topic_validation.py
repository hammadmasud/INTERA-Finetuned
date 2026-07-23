import re


INVALID_TOPIC_MESSAGES = {
    "asdf",
    "hello",
    "hello world",
    "hi",
    "qwerty",
    "test",
    "pizza is good",
    "blah blah",
}


def is_valid_interview_topic(topic: str) -> bool:
    cleaned = re.sub(r"\s+", " ", (topic or "").strip())
    if not cleaned:
        return False
    if len(cleaned) > 120:
        return False
    if cleaned.lower() in INVALID_TOPIC_MESSAGES:
        return False
    if not re.search(r"[A-Za-z]", cleaned):
        return False
    if re.fullmatch(r"([A-Za-z])\1{3,}", cleaned.replace(" ", ""), re.IGNORECASE):
        return False
    if len(cleaned) >= 4 and len(set(cleaned.lower().replace(" ", ""))) <= 2:
        return False
    return True


def invalid_topic_message(topic: str) -> str:
    return f"'{topic}' does not appear to be a valid professional job role or interview topic."
