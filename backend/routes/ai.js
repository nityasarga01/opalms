
const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Generic handler for generateContent
const handleGenerateContent = async (req, res, model, prompt, isJson = true) => {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        
        const responseText = response.text;

        if (isJson) {
            // Clean the response to ensure it's valid JSON
            const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            try {
                const jsonResponse = JSON.parse(cleanedText);
                return res.status(200).json(jsonResponse);
            } catch (e) {
                console.error("AI returned non-JSON response when JSON was expected:", cleanedText);
                // Fallback: try to generate again with a stricter prompt
                 const retryResponse = await ai.models.generateContent({
                    model: model,
                    contents: `${prompt}. IMPORTANT: Your response MUST be valid JSON, with no extra text or markdown formatting.`,
                });
                const retryText = retryResponse.text.replace(/```json/g, '').replace(/```/g, '').trim();
                try {
                    const retryJson = JSON.parse(retryText);
                    return res.status(200).json(retryJson);
                } catch (retryError) {
                    throw new Error("AI failed to generate valid JSON response after retry.");
                }
            }
        } else {
            res.status(200).json({ text: responseText });
        }
    } catch (error) {
        console.error(`AI generation error for model ${model}:`, error);
        res.status(500).json({ success: false, error: error.message || 'AI content generation failed.' });
    }
};

const createPrompt = (template, context) => {
    let prompt = template;
    for (const key in context) {
        const value = typeof context[key] === 'object' ? JSON.stringify(context[key], null, 2) : context[key];
        prompt = prompt.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    return prompt;
};

// --- Meeting Summary ---
router.post('/generate-meeting-summary', protect, (req, res) => {
    const prompt = `You are an expert meeting assistant. Analyze the following transcript and summarize it. Your response MUST be a single valid JSON object with the following keys: "title" (a concise title for the meeting), "discussionPoints" (an array of strings summarizing key topics), "decisionsMade" (an array of strings for any decisions reached), and "actionItems" (an array of objects, each with "item" and optional "assignee" string properties). Transcript: {{transcript}}`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body));
});

// --- MOU Extraction ---
router.post('/extract-mou-details', protect, (req, res) => {
    const prompt = `You are a legal assistant. Analyze the MOU text and extract the following into a single valid JSON object: "title", "partnerName", "startDate" (format YYYY-MM-DD), "endDate" (format YYYY-MM-DD), and "deliverables" (an array of objects with "title" and "description" string properties). Text: {{mouText}}`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body));
});

// --- Activity Report ---
router.post('/generate-activity-report', protect, (req, res) => {
    const prompt = `Generate a formal, detailed report for a field activity. The report should be well-structured markdown. Context: Project "{{projectName}}", Task: "{{taskName}}". Activity Details: {{activity}}. User instructions: {{customPrompt}}.`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body), false);
});

// --- Social Post ---
router.post('/generate-social-post', protect, (req, res) => {
    const prompt = `Create a short, engaging social media post (e.g., for LinkedIn or Twitter) about a project activity. Include relevant hashtags. Project: "{{projectName}}". Activity: {{activity}}. Custom instructions: {{customPrompt}}`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body), false);
});

// --- Project Description Suggestion (Simple) ---
router.post('/suggest-project-description', protect, (req, res) => {
    const prompt = `Suggest a concise, one-paragraph project description for a project titled: "{{projectTitle}}".`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body), false);
});

// --- Project Description Suggestion (Detailed) ---
router.post('/generate-detailed-description', protect, (req, res) => {
    const prompt = `Write a detailed, compelling project description based on these details: Theme: "{{theme}}", Location: "{{location}}", Beneficiaries: "{{beneficiaries}}", Key Activities: "{{activities}}".`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body), false);
});

// --- KPI Suggestions ---
router.post('/suggest-kpis', protect, (req, res) => {
    const prompt = `For a project with the goal "{{projectGoal}}", suggest 3-5 relevant Key Performance Indicators (KPIs). Respond with a single valid JSON object with a key "kpis" which is an array of strings.`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body));
});

// --- KPI Description Suggestion ---
router.post('/suggest-kpi-description', protect, (req, res) => {
    const prompt = `Write a brief, clear description for a KPI named "{{kpiName}}". The description should explain what it measures and why it's important. Respond with a single valid JSON object with a key "description" which is a string.`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body));
});

// --- Impact Analysis Report ---
router.post('/generate-impact-report', protect, (req, res) => {
    const prompt = `You are an M&E expert. Generate a comprehensive impact analysis report in well-structured markdown. Analyze the provided project data, including KPIs, activities, and financials. If an MOU title is provided, mention the partnership. Project Data: {{project}}. MOU Title: {{mouTitle}}.`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body), false);
});

// --- Project Health Analysis ---
router.post('/analyze-project-health', protect, (req, res) => {
    const prompt = `As a project management expert, analyze the health of this project based on its data (budget, tasks, risks, timeline). Provide a summary in markdown with sections for 'Current Status', 'Potential Risks', and 'Recommendations'. Project Data: {{project}}`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body), false);
});

// --- General Project Report ---
router.post('/generate-project-report', protect, (req, res) => {
    const prompt = `Generate a '{{reportType}}' report in markdown format. Use data from the following projects: {{projects}}. The report should cover the date range from {{dateRangeStr.start}} to {{dateRangeStr.end}}. Additional instructions: {{userPrompt}}.`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body), false);
});

// --- Financial Report ---
router.post('/generate-financial-report', protect, (req, res) => {
    const prompt = `Generate a financial summary report in markdown. Analyze expenses and budget utilization for the provided projects within the date range. Projects: {{projects}}. Date Range: {{dateRangeStr.start}} to {{dateRangeStr.end}}. User Instructions: {{userPrompt}}.`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body), false);
});

// --- Report from Document ---
router.post('/generate-report-from-document', protect, (req, res) => {
    const prompt = `Based on the following document text, perform the requested action. Document Text: "{{documentText}}". User's instructions: "{{userPrompt}}". Format your response in clear markdown.`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body), false);
});

// --- Subtask Suggestions ---
router.post('/suggest-subtasks', protect, (req, res) => {
    const prompt = `For a primary task titled "{{taskTitle}}", suggest a list of 3-5 logical sub-tasks. Respond with a single valid JSON object with a key "subtasks" which is an array of strings.`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body));
});

// --- Grant Proposal Section ---
router.post('/generate-grant-section', protect, (req, res) => {
    const prompt = `You are a professional grant writer. Write the "{{sectionTitle}}" section of a grant proposal. Project Snapshot: {{projectSnapshot}}. Funder Info: {{funderInfo}}. Custom Instructions: {{userPrompt}}. Respond in well-structured markdown.`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body), false);
});

// --- Template from Goal ---
router.post('/generate-template-from-goal', protect, (req, res) => {
    const prompt = `Based on the project goal "{{goal}}", generate a project template. Your response MUST be a single valid JSON object with keys: "name" (string), "description" (string), "category" (string from a relevant social sector), "sdgIds" (array of numbers), "defaultKPIs" (array of objects with "name" and "unit"), "defaultTasks" (array of objects with "title" and "category"), and "defaultMilestones" (array of objects with "title" and "description").`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body));
});

// --- LogFrame Suggestions ---
router.post('/suggest-logframe-indicators', protect, (req, res) => {
    const prompt = `For a logframe objective "{{objective}}", suggest 2-3 relevant indicators. Respond with a single valid JSON object with a key "indicators" which is an array of strings.`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body));
});

router.post('/suggest-logframe-assumptions', protect, (req, res) => {
    const prompt = `For a logframe objective "{{objective}}", suggest 2-3 potential assumptions or risks. Respond with a single valid JSON object with a key "assumptions" which is an array of strings.`;
    handleGenerateContent(req, res, 'gemini-2.5-flash', createPrompt(prompt, req.body));
});

router.post('/analyze-logframe', protect, (req, res) => {
    const prompt = `As an M&E expert, analyze this LogFrame for project "{{projectName}}". Check for logical consistency between goals, outcomes, outputs, and activities. Are the indicators strong? Are the assumptions realistic? Provide your feedback in markdown. LogFrame Data: {{logframe}}`;
    handleGenerateContent(req, res, 'gemini-2.5-pro', createPrompt(prompt, req.body), false);
});


module.exports = router;
