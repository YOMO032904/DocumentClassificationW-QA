// pages/api/classify-and-query.ts

import type { NextApiRequest, NextApiResponse } from 'next';
// 1. Import the pipeline function from Transformers.js
import { pipeline } from '@xenova/transformers';

// Define the shape of the expected request body
interface DocumentQueryRequest {
  documentText: string;
  userQuestion: string;
}

// Define the shape of the response
interface DocumentQueryResponse {
  success: boolean;
  classification: string;
  answer: string;
  error?: string;
}

// 2. Initialize the two NLP pipelines (outside the handler for efficiency)
let classifier: any = null;
let question_answerer: any = null;

async function initializePipelines() {
  if (!classifier) {
    // Model for Zero-Shot Classification (can classify text into any label list)
    classifier = await pipeline(
      'zero-shot-classification', 
      'Xenova/mobilebert-uncased-mnli' // A small, fast model for classification
    );
  }
  if (!question_answerer) {
    // Model for Extractive Question Answering
    question_answerer = await pipeline(
      'question-answering', 
      'Xenova/distilbert-base-uncased-distilled-squad' // A small, fast QA model
    );
  }
}


export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DocumentQueryResponse | { message: string }>
) {
  // Ensure the pipelines are initialized before proceeding
  await initializePipelines();

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { documentText, userQuestion }: DocumentQueryRequest = req.body;

  if (!documentText || !userQuestion) {
    return res.status(400).json({ message: 'Missing documentText or userQuestion in the request body.' });
  }

  // Define potential categories for classification
  const candidateLabels = ['HR Policy', 'Legal Contract', 'IT Manual', 'Financial Report', 'Marketing Material'];

  // --- START NLP CORE LOGIC (Runs on Node.js Server) ---
  
  // 3. Document Classification (DC)
  let classifiedCategory = 'Unclassified';
  try {
    const classificationResult = await classifier(documentText, candidateLabels);
    // Find the label with the highest score
    classifiedCategory = classificationResult.labels[0];
    
  } catch (e) {
    console.error("Classification error:", e);
    return res.status(500).json({ message: 'Failed during document classification.' });
  }

  // 4. Targeted Question Answering (QA)
  let extractedAnswer = `Document classified as ${classifiedCategory}. No specific answer found.`;
  
  try {
    const qaResult = await question_answerer(userQuestion, documentText);
    
    // The QA model finds the most relevant answer span
    if (qaResult && qaResult.answer) {
      extractedAnswer = qaResult.answer;
    }
  } catch (e) {
    console.error("QA error:", e);
    // Continue with the default message if QA fails
  }

  // --- END NLP CORE LOGIC ---

  // 5. Send the response back to the React Frontend
  res.status(200).json({
    success: true,
    classification: classifiedCategory,
    answer: extractedAnswer,
  });
}