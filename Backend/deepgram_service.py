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

def transcribe(file_path):
    try:
        deepgram: DeepgramClient = DeepgramClient(DG_API_KEY)
        print(f"[Deepgram] Transcribing file: {file_path}")

        with open(file_path, "rb") as file:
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
        
        options: PrerecordedOptions = PrerecordedOptions(**params)

        response = (
            deepgram.listen.prerecorded.v("1").transcribe_file(
                payload,
                options,
                timeout=httpx.Timeout(3600.0, connect=60.0)
            )
        )

        output = response.to_json()
        full_json = json.loads(output)

        detected_language = full_json["results"]["channels"][0].get("detected_language", "")

        full_text_split = full_json['results']['channels'][0]['alternatives'][0]['paragraphs']
        duration = full_json['metadata']['duration']

        transcription_segments = []
        for paragraph in full_text_split['paragraphs']:
            speaker = paragraph['speaker']
            
            for sentence in paragraph["sentences"]:
                timestamp = seconds_to_hms(round(sentence["start"]))
                text = sentence["text"].strip()
                
                existing_segment = None
                for segment in transcription_segments:
                    if segment["timestamp"] == timestamp and segment["speaker"] == f"Speaker {speaker}":
                        existing_segment = segment
                        break
                
                if existing_segment:
                    existing_segment["text"] += " " + text
                else:
                    segment = {
                        "timestamp": timestamp,
                        "speaker": f"Speaker {speaker}",
                        "text": text
                    }
                    transcription_segments.append(segment)

        print(f"[Deepgram] Transcription completed. Duration: {duration} seconds, Detected Language: {detected_language}")
        return transcription_segments, duration, detected_language

    except Exception as e:
        print(f"[Deepgram] Error: {str(e)}")
        raise Exception(f"[Deepgram] Error: {str(e)}")

def seconds_to_hms(seconds):
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    remaining_seconds = seconds % 60
    return f"{hours:02}:{minutes:02}:{remaining_seconds:02}"