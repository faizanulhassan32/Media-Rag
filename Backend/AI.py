import json
from config import groq_client
import json
import re
from config import groq_client

def identify_speakers(transcription_segments):
    try:
        
        full_text = ""
        unique_speakers = set()
        
        for segment in transcription_segments:
            speaker = segment["speaker"]
            timestamp = segment["timestamp"]
            text = segment["text"]
            
            full_text += f"[{timestamp}] {speaker}: {text}\n"
            unique_speakers.add(speaker)
        
        speaker_list = sorted(list(unique_speakers))
        
        system_prompt = """
            You are an expert at analyzing meeting transcriptions and identifying speakers. Your task is to identify the actual names of each speaker based on context clues in the conversation.

            Look for:
            - Introductions (e.g., "My name is John Smith")
            - Others addressing speakers by name (e.g., "Thank you, Dr. Johnson")
            - Titles or roles mentioned (e.g., "the chairman", "the presenter")
            - Context clues about who is speaking

            If you cannot identify a speaker's name, use descriptive titles like "Moderator", "Host", "Presenter", "Chairman", "Manager", or "Participant 1", "Participant 2", etc.

            Always return your response as valid JSON with the exact structure requested.
        """
        
        user_prompt = f"""
            Analyze this transcription and identify the actual names of each speaker.

            Speakers found: {speaker_list}

            Return your response as a valid JSON object with this exact structure:
            {{
                "speaker_mapping": {{
                    "Speaker 0": "Actual Name or Title",
                    "Speaker 1": "Actual Name or Title",
                    "Speaker 2": "Actual Name or Title"
                }}
            }}

            Transcription:
            {full_text}
        """
        
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ],
            model="llama-3.1-8b-instant",
            temperature=0.1,
            max_tokens=1024,
            response_format={"type": "json_object"}
        )
        
        response_content = chat_completion.choices[0].message.content
        
        result = json.loads(response_content)
        speaker_mapping = result.get("speaker_mapping", {})
        return speaker_mapping
        
    except json.JSONDecodeError as e:
        print(f"[AI] JSON parsing error in speaker identification: {str(e)}")
        default_mapping = {}
        for segment in transcription_segments:
            speaker = segment["speaker"]
            if speaker not in default_mapping:
                default_mapping[speaker] = speaker
        return default_mapping
        
    except Exception as e:
        print(f"[AI] Error in speaker identification: {str(e)}")
        default_mapping = {}
        for segment in transcription_segments:
            speaker = segment["speaker"]
            if speaker not in default_mapping:
                default_mapping[speaker] = speaker
        return default_mapping

def apply_speaker_mapping(transcription_segments, speaker_mapping):
    try:
        
        updated_segments = []
        for segment in transcription_segments:
            updated_segment = segment.copy()
            original_speaker = segment["speaker"]
            
            mapped_name = speaker_mapping.get(original_speaker, original_speaker)
            updated_segment["speaker"] = mapped_name
            
            updated_segments.append(updated_segment)
        
        return updated_segments
        
    except Exception as e:
        print(f"[AI] Error applying speaker mapping: {str(e)}")
        return transcription_segments

def summary_action_items(transcription_text):
    try:
        
        system_prompt = """
            You are an expert at analyzing meeting transcriptions and extracting key information. Your   task is to provide a concise summary and identify specific action items from meeting content.

            For summaries: Focus on main topics, decisions made, and key discussion points in 2-3 paragraphs.
            For action items: Extract specific tasks, commitments, follow-ups, or next steps mentioned by participants.

            Always return valid JSON with the exact structure requested.
        """
        
        user_prompt = f"""
            Analyze the following transcription and provide:
            1. A concise summary (2-3 paragraphs) highlighting the main topics discussed
            2. A list of specific action items (tasks, commitments, follow-ups mentioned)

            Return your response as a valid JSON object with exactly this structure:
            {{
                "summary": "Your summary here...",
                "action_items": [
                    "Action item 1",
                    "Action item 2"
                ]
            }}

            If no action items are found, return an empty array for action_items.

            Transcription:
            {transcription_text}
        """
        
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ],
            model="llama-3.1-8b-instant",
            temperature=0.3,
            max_tokens=2048,
            response_format={"type": "json_object"}
        )
        
        response_content = chat_completion.choices[0].message.content
        result = json.loads(response_content)
        return result
        
    except json.JSONDecodeError as e:
        print(f"[AI] JSON parsing error: {str(e)}")
        return {
            "summary": "Unable to generate summary due to parsing error.",
            "action_items": []
        }
    except Exception as e:
        print(f"[AI] Error generating summary and action items: {str(e)}")

def rag_chat_response(context, question, chat_history=None):
    try:
        print("[AI] Generating RAG-based chat response")
        
        system_prompt = """
            You are an AI assistant that helps users understand meeting content. You have access to relevant excerpts from a meeting transcription. Answer questions based only on the provided context from the meeting.

            Guidelines:
            - Answer only based on the provided meeting context
            - If the question cannot be answered from the context, say so politely
            - Include relevant timestamps and speaker names when helpful
            - Be concise but comprehensive
            - If referencing specific parts, mention the timestamp

            Always provide helpful, accurate responses based on the meeting content.
        """
        
        chat_context = ""
        if chat_history:
            for msg in chat_history[-3:]:
                role = "User" if msg.get('role') == 'user' else "Assistant"
                chat_context += f"{role}: {msg.get('content', '')}\n"
        
        previous_conv = f"Previous conversation:\n{chat_context}" if chat_context else ""
        
        user_prompt = f"""
            Meeting Context:
            {context}

            {previous_conv}

            Question: {question}

            Please answer based on the meeting context provided above.
        """
        
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ],
            model="llama-3.1-8b-instant",
            temperature=0.3,
            max_tokens=1024
        )
        
        response = chat_completion.choices[0].message.content
        print(f"[AI] Generated response: {response[:100]}...")
        return response
        
    except Exception as e:
        print(f"[AI] Error generating RAG response: {str(e)}")
        return "I apologize, but I'm having trouble processing your question at the moment. Please try again."

