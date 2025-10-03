import json
import os
from dotenv import load_dotenv
from deepgram import (
    DeepgramClient,
    PrerecordedOptions,
    FileSource,
)
import httpx

load_dotenv()
DG_API_KEY = os.getenv("DG_API_KEY")

def transcribe(audio_file_path, keywords=None):
    try:
        print("[Deepgram] Setting Configuration")
        deepgram: DeepgramClient = DeepgramClient(DG_API_KEY)

        with open(audio_file_path, "rb") as file:
            buffer_data = file.read()

        payload: FileSource = {
            "buffer": buffer_data,
        }

        params = {
            "model":"nova-3",
            "smart_format":True,
            "paragraphs":True,
            "punctuate":True,
            "diarize":True,
            "utterances":True,
            "detect_language" : True,
        }

        used_keywords = False
        if keywords:
            params["keyterm"] = keywords
            used_keywords = True
        
        options: PrerecordedOptions = PrerecordedOptions(**params)

        print("[Deepgram] Starting Transcription")
        response = (
            deepgram.listen.prerecorded.v("1").transcribe_file(
                payload,
                options,
                timeout=httpx.Timeout(3600.0, connect=30.0)
            )
        )

        output = response.to_json()
        full_json = json.loads(output)

        detected_language = full_json["results"]["channels"][0].get("detected_language", "")
        print(f"[Deepgram] Detected Language: {detected_language}")

        full_text_split = full_json['results']['channels'][0]['alternatives'][0]['paragraphs']
        duration = full_json['metadata']['duration']

        full_text = str()
        previous_speaker = None
        for paragraph in full_text_split['paragraphs']:
            if previous_speaker != paragraph['speaker']:
                previous_speaker = paragraph['speaker']
                time_stamp = seconds_to_hms(round(paragraph['start']))
                full_text = full_text + f"\n\n [{time_stamp}] Speaker {paragraph['speaker']}: "

            for sentence in paragraph["sentences"]:
                full_text = full_text + " " + sentence["text"]

        print("[Deepgram] Transcription Complete")
        return full_text, duration, used_keywords

    except Exception as e:
        print(f"[Deepgram] Error: {str(e)}")
        raise Exception(f"[Deepgram] Error: {str(e)}")

def seconds_to_hms(seconds):
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    remaining_seconds = seconds % 60
    return f"{hours:02}:{minutes:02}:{remaining_seconds:02}"