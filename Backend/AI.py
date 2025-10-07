import json
from config import groq_client

def summary_action_items(transcription_text):
    try:
        print("[AI] Starting summary and action items generation")
        
        prompt = f"""
            You are an expert at analyzing meeting transcriptions and extracting key information. 
            
            Please analyze the following transcription and provide:
            1. A concise summary (2-3 paragraphs) highlighting the main topics discussed
            2. A list of specific action items (tasks, commitments, follow-ups mentioned)
            
            Return your response as a valid JSON object with exactly this structure:
            {{
                "summary": "Your summary here...",
                "action_items": [
                    "Action item 1",
                    "Action item 2",
                    "..."
                ]
            }}
            
            If no action items are found, return an empty array for action_items.
            
            Transcription:
            {transcription_text}
        """
        
        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model="llama-3.1-8b-instant",
            temperature=0.3,
            max_tokens=2048,
            response_format={"type": "json_object"}
        )
        
        response_content = chat_completion.choices[0].message.content
        print(f"[AI] Raw response content: {response_content}")
        
        result = json.loads(response_content)
        print(f"[AI] Successfully parsed JSON response")
        
        print(f"[AI] Generated summary: {result.get('summary', '')}")
        print(f"[AI] Generated action items: {result.get('action_items', [])}")
        
        return result
        
    except json.JSONDecodeError as e:
        print(f"[AI] JSON parsing error: {str(e)}")
        return {
            "summary": "Unable to generate summary due to parsing error.",
            "action_items": []
        }
    except Exception as e:
        print(f"[AI] Error generating summary and action items: {str(e)}")
        return {
            "summary": "Unable to generate summary due to an error.",
            "action_items": []
        }