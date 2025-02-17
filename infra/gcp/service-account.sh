#!/bin/bash

# Set project and region
export PROJECT_ID="genai-discovery-platform"
export REGION="us-central1"

# Create service accounts
gcloud iam service-accounts create genai-k8s-sa \
    --display-name="Kubernetes Service Account" \
    --project=$PROJECT_ID

# Create service account key
gcloud iam service-accounts keys create genai-k8s-sa-key.json \
    --iam-account=genai-k8s-sa@$PROJECT_ID.iam.gserviceaccount.com

# Assign roles
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:genai-k8s-sa@$PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/container.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:genai-k8s-sa@$PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/storage.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:genai-k8s-sa@$PROJECT_ID.iam.gserviceaccount.com" \
    --role="roles/monitoring.admin"

# Create Kubernetes secret from service account key
kubectl create secret generic gcp-service-account \
    --from-file=service-account.json=genai-k8s-sa-key.json \
    -n genai-discovery-platform

# Print success message
echo "GCP Service Account created and Kubernetes secret generated successfully!"
