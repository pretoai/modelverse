from typing import Any, Dict
from django.conf import settings
import requests

class InferenceService:
    def __init__(self):
        self.inference_url = settings.INFERENCE_API_URL
        self.api_key = settings.INFERENCE_API_KEY

    def run_inference(self, model: 'AIModel', input_data: Any) -> Dict:
        """
        Run inference using the specified model and input data.
        Returns the model's output.
        """
        try:
            # Validate input format
            self._validate_input(model, input_data)

            # Prepare request
            headers = {
                'Authorization': f'Bearer {self.api_key}',
                'Content-Type': 'application/json'
            }

            payload = {
                'model_id': model.id,
                'input': input_data,
                'parameters': model.inference_parameters
            }

            # Make API call
            response = requests.post(
                f'{self.inference_url}/predict',
                headers=headers,
                json=payload
            )
            response.raise_for_status()

            return response.json()['output']

        except requests.exceptions.RequestException as e:
            raise Exception(f"Inference API error: {str(e)}")
        except Exception as e:
            raise Exception(f"Error running inference: {str(e)}")

    def _validate_input(self, model: 'AIModel', input_data: Any) -> None:
        """
        Validate that the input data matches the model's requirements.
        Raises ValueError if validation fails.
        """
        if not model.is_input_valid(input_data):
            raise ValueError("Invalid input format for this model")
