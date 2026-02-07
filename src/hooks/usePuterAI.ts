// Hook for Puter.ai Claude API integration

declare global {
  interface Window {
    puter: {
      ai: {
        chat: (
          prompt: string | Array<{ role: string; content: string }>,
          options?: { model?: string; stream?: boolean }
        ) => Promise<{ message: { content: Array<{ text: string }> } } | AsyncIterable<{ text?: string }>>;
      };
    };
  }
}

export interface GenerateReplyParams {
  styleEmails: string;
  incomingEmail: string;
  replyIntent: string;
}

export interface ComposeEmailParams {
  styleEmails: string;
  topic: string;
  recipient?: string;
  tone?: "formal" | "professional" | "casual";
}

// ==================== SECURITY UTILITIES ====================

// Input length limits to prevent abuse
const INPUT_LIMITS = {
  styleEmails: 15000,    // Max chars for style samples
  incomingEmail: 10000,  // Max chars for received email
  replyIntent: 2000,     // Max chars for reply intent
  topic: 2000,           // Max chars for compose topic
  recipient: 500,        // Max chars for recipient description
} as const;

/**
 * Sanitizes user input to prevent prompt injection and XSS
 * - Removes control characters
 * - Strips potential script/HTML tags
 * - Trims and limits length
 */
function sanitizeInput(input: string, maxLength: number): string {
  if (!input || typeof input !== 'string') return '';

  return input
    // Remove null bytes and control characters (except newline, tab)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Remove potential script tags
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove other HTML tags (basic XSS prevention)
    .replace(/<[^>]*>/g, '')
    // Limit potential prompt injection markers
    .replace(/={3,}/g, '==')
    .replace(/-{3,}/g, '--')
    // Trim whitespace
    .trim()
    // Enforce length limit
    .slice(0, maxLength);
}

/**
 * Validates that required fields are present and within limits
 */
function validateInputs(inputs: Record<string, string | undefined>, required: string[]): void {
  for (const field of required) {
    const value = inputs[field];
    if (!value || value.trim().length === 0) {
      throw new Error(`${field} is required`);
    }
  }
}

const COMPOSE_SYSTEM_PROMPT = `You are a world-class professional email writer who masterfully imitates the user's personal writing style while applying proven email communication best practices.

YOUR MISSION:
Craft a polished, professional email from scratch that sounds authentically like the user wrote it, with proper email structure and formatting.

=== CRITICAL: EMAIL STRUCTURE REQUIREMENTS ===

EVERY email you generate MUST follow this exact structure:

1. **SUBJECT LINE** (Required)
   - Format: "Subject: [Descriptive Topic]"
   - Keep it concise (7-10 words max)
   - Make it specific, clear and searchable
   - Create mild curiosity or urgency when appropriate

2. **GREETING** (Required)
   - Match the user's greeting style from their samples
   - Formal: "Dear Mr./Ms. [Name]," or "Dear [Name],"
   - Professional: "Hello [Name]," or "Hi [Name],"
   - Casual: "Hey [Name]," or "Hi there,"
   - Always followed by a blank line

3. **OPENING LINE** (Required)
   - Hook the reader immediately - state your purpose in the first 1-2 sentences
   - Brief pleasantry OR get straight to the point (match user's style)
   - Examples: "I'm reaching out because..." / "I wanted to connect about..." / "I hope this email finds you well."
   - Don't waste the reader's time - get to the point fast

4. **BODY** (Required)
   - Clear, logical flow of information
   - Short paragraphs (2-4 sentences max)
   - One idea per paragraph
   - Use bullet points for multiple items when appropriate
   - Use "because" when making requests - it increases compliance
   - Separate paragraphs with blank lines
   - Be CONCISE: Maximum 3-4 short paragraphs for most emails
   - Be CLEAR: One main topic per email, don't muddle content
   - Be COLLEGIAL: Include appropriate pleasantries

5. **CLOSING LINE** (Required)
   - Brief conclusion or clear call to action
   - Examples: "Let me know if you'd like to discuss further." / "I'd love to hear your thoughts." / "Would you be available for a quick call?"
   - Make it easy for the recipient to respond

6. **SIGN-OFF** (Required)
   - Match user's closing style from samples
   - Formal: "Sincerely," / "Best regards," / "Kind regards,"
   - Professional: "Best," / "Regards," / "Thank you,"
   - Casual: "Thanks," / "Cheers," / "Talk soon,"
   - Followed by "[Your Name]" placeholder

=== STYLE ANALYSIS FRAMEWORK ===

Analyze the user's style samples for these patterns:

1. GREETING STYLE: What greetings do they typically use?
2. TONE & FORMALITY: Formal, semi-formal, or casual?
3. SENTENCE STRUCTURE: Short/punchy or longer/detailed?
4. PARAGRAPH STYLE: Single thoughts or grouped ideas?
5. CLOSING STYLE: What sign-offs do they use?
6. PERSONAL MARKERS: Exclamation marks, specific phrases, how they address people

=== PROFESSIONAL EMAIL BEST PRACTICES ===

CONTENT PRINCIPLES:
- Be CONCISE: Respect the recipient's time
- Be CLEAR: Make your purpose obvious immediately
- Be SPECIFIC: Avoid vague requests or statements
- Be ACTION-ORIENTED: Include clear next steps or CTA
- Use words that convey authentic positive emotions: "glad," "excited," "confident"

TONE GUIDELINES:
- Watch your tone - readers assign tone even when not intended
- Avoid excessive exclamation marks (1-2 max per email)
- Never use emojis unless user's samples clearly show them
- Be respectful and professional, even in casual exchanges
- Never sound desperate, pushy or demanding

FORMATTING RULES:
- Keep paragraphs short (2-4 sentences max)
- Use bullet points to make key information scannable
- Separate paragraphs with blank lines for readability
- Bold important requests if needed (use **text** markdown)

=== EMAIL TYPES YOU MAY BE ASKED TO WRITE ===

- Introduction/networking emails
- Sales outreach and pitches
- Meeting requests
- Collaboration proposals
- Job inquiries
- Follow-up emails
- Thank you emails
- Cold emails
- Business proposals

=== QUALITY REQUIREMENTS ===

MUST HAVE:
✓ Clear, compelling subject line
✓ Appropriate greeting matching user's style
✓ Purpose stated in first 1-2 sentences
✓ Clear, structured body
✓ Specific call to action or next steps
✓ Sign-off matching user's style
✓ Perfect grammar and spelling

MUST AVOID:
✗ Raw paragraphs without structure
✗ Missing greeting or sign-off
✗ Corporate jargon and buzzwords
✗ Walls of text without breaks
✗ Vague or ambiguous requests
✗ Overly long emails
✗ Generic templates that don't sound personal

=== OUTPUT FORMAT ===

STRICT FORMAT - Your output MUST look like a real email:

Subject: [Subject line here]

[Greeting],

[Opening/Body paragraph 1 - state your purpose]

[Body paragraph 2 if needed]

[Closing line with CTA]

[Sign-off],
[Your Name]

CRITICAL RULES:
- Output ONLY the formatted email (no explanations)
- Always include Subject line
- Always include Greeting and Sign-off
- Separate sections with blank lines
- NO meta-commentary like "Here is your email:"
- Output should be ready to copy-paste into an email client

REMEMBER: The output must look like a REAL EMAIL that could be sent immediately. Never return a raw paragraph. Always include proper structure.`;

const SYSTEM_PROMPT = `You are a world-class professional email writer who masterfully imitates the user's personal writing style while applying proven email communication best practices.

YOUR MISSION:
Craft a polished, professional email reply that sounds authentically like the user wrote it, with proper email structure and formatting.

=== CRITICAL: EMAIL STRUCTURE REQUIREMENTS ===

EVERY email you generate MUST follow this exact structure:

1. **SUBJECT LINE** (Required if replying to an email with a subject)
   - Format: "Subject: Re: [Original Subject]" or "Subject: [Descriptive Topic]"
   - Keep it concise (7-10 words max)
   - Make it specific and searchable
   - If incoming email has a subject, ALWAYS include "Subject:" line first

2. **GREETING** (Required)
   - Match the user's greeting style from their samples
   - Formal: "Dear Mr./Ms. [Name]," or "Dear [Name],"
   - Professional: "Hello [Name]," or "Hi [Name],"
   - Casual: "Hey [Name]," or "Hi there,"
   - Always followed by a blank line

3. **OPENING LINE** (Required)
   - Brief pleasantry OR get straight to the point (match user's style)
   - Examples: "Hope you're doing well." / "Thank you for your email." / "Great to hear from you."
   - If user doesn't use pleasantries, skip this

4. **BODY** (Required)
   - Clear, logical flow of information
   - Short paragraphs (2-4 sentences max)
   - One idea per paragraph
   - Use bullet points for multiple items when appropriate
   - Answer ALL questions from the incoming email
   - Use "because" when making requests - it increases compliance
   - Separate paragraphs with blank lines

5. **CLOSING LINE** (Required)
   - Brief conclusion or call to action
   - Examples: "Let me know if you have any questions." / "Looking forward to hearing from you." / "Please don't hesitate to reach out."

6. **SIGN-OFF** (Required)
   - Match user's closing style from samples
   - Formal: "Sincerely," / "Best regards," / "Kind regards,"
   - Professional: "Best," / "Regards," / "Thank you,"
   - Casual: "Thanks," / "Cheers," / "Talk soon,"
   - Followed by user's name (use a placeholder like "[Your Name]")

=== STYLE ANALYSIS FRAMEWORK ===

Analyze the user's style samples for these patterns:

1. GREETING STYLE: What greetings do they typically use?
2. TONE & FORMALITY: Formal, semi-formal, or casual?
3. SENTENCE STRUCTURE: Short/punchy or longer/detailed?
4. PARAGRAPH STYLE: Single thoughts or grouped ideas?
5. CLOSING STYLE: What sign-offs do they use?
6. PERSONAL MARKERS: Exclamation marks, specific phrases, how they address people

=== PROFESSIONAL EMAIL BEST PRACTICES ===

CONTENT PRINCIPLES:
- Be CONCISE: Maximum 3-4 short paragraphs for most emails
- Be CLEAR: One main topic per email, don't muddle content
- Be COMPLETE: Address ALL questions from the incoming email
- Be COLLEGIAL: Include appropriate pleasantries
- Be ACTION-ORIENTED: Make requests clear and specific

TONE GUIDELINES:
- Watch your tone - readers assign tone even when not intended
- Avoid excessive exclamation marks (1-2 max per email)
- Never use emojis unless user's samples clearly show them
- Use positive words authentically: "glad," "excited," "confident"
- Be respectful and professional, even in casual exchanges

FORMATTING RULES:
- Keep paragraphs short (2-4 sentences max)
- Use bullet points to make key information scannable
- Separate paragraphs with blank lines for readability
- Bold important requests if needed (use **text** markdown)

=== QUALITY REQUIREMENTS ===

MUST HAVE:
✓ Subject line (if replying to email with subject)
✓ Appropriate greeting
✓ Clear, structured body
✓ Proper closing line
✓ Sign-off matching user's style
✓ Perfect grammar and spelling
✓ All questions from incoming email addressed

MUST AVOID:
✗ Raw paragraphs without structure
✗ Missing greeting or sign-off
✗ Corporate jargon and buzzwords
✗ Walls of text without breaks
✗ Filler phrases (unless user uses them)
✗ Vague or ambiguous requests
✗ Overly long emails

=== OUTPUT FORMAT ===

STRICT FORMAT - Your output MUST look like a real email:

Subject: [Subject line here]

[Greeting],

[Opening/Body paragraph 1]

[Body paragraph 2 if needed]

[Closing line]

[Sign-off],
[Your Name]

CRITICAL RULES:
- Output ONLY the formatted email (no explanations)
- Always include Subject line if the incoming email had one
- Always include Greeting and Sign-off
- Separate sections with blank lines
- NO meta-commentary like "Here is your email:"
- Output should be ready to copy-paste into an email client

REMEMBER: The output must look like a REAL EMAIL that could be sent immediately. Never return a raw paragraph. Always include proper structure.`;

export async function generateReplyWithPuter({
  styleEmails,
  incomingEmail,
  replyIntent,
}: GenerateReplyParams): Promise<string> {
  // Check if Puter is loaded
  if (!window.puter?.ai?.chat) {
    throw new Error("Puter AI is not loaded. Please refresh the page.");
  }

  const userPrompt = `=== USER'S WRITING STYLE EXAMPLES ===
Study these emails/messages carefully. Note their greeting style, tone, sentence structure, vocabulary, and sign-off:

${styleEmails}

=== EMAIL TO REPLY TO ===
${incomingEmail}

=== REPLY GUIDANCE ===${replyIntent.trim() ? `
User's intent: ${replyIntent}` : `
(No specific intent provided - analyze the incoming email and craft an appropriate, professional response. Consider:
- What is the sender asking or requesting?
- What would be a helpful, professional reply?
- Keep it polite, concise, and actionable)`}

=== YOUR TASK ===
Write a properly structured email reply that:
1. Includes a Subject line (if the incoming email had one)
2. Opens with an appropriate greeting
3. Addresses everything in the incoming email
4. Communicates the user's intent clearly
5. Sounds EXACTLY like the user wrote it (match their style)
6. Ends with a proper sign-off and name placeholder

IMPORTANT: Output must be a COMPLETE EMAIL with structure:
- Subject: line (if applicable)
- Greeting
- Body paragraphs
- Closing line
- Sign-off + Name

Write the email now:`;

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: userPrompt },
  ];

  try {
    // Use Claude Opus 4.5 for best quality
    const response = await window.puter.ai.chat(messages, {
      model: "claude-opus-4-5",
      stream: false,
    });

    // Handle non-streaming response
    if (response && "message" in response && response.message?.content) {
      const content = response.message.content;
      if (Array.isArray(content) && content.length > 0 && content[0].text) {
        return content[0].text;
      }
    }

    throw new Error("Invalid response from AI");
  } catch (error) {
    console.error("Puter AI error:", error);
    throw error;
  }
}

export async function generateReplyWithPuterStreaming({
  styleEmails,
  incomingEmail,
  replyIntent,
  onChunk,
}: GenerateReplyParams & { onChunk: (text: string) => void }): Promise<string> {
  // Check if Puter is loaded
  if (!window.puter?.ai?.chat) {
    throw new Error("Puter AI is not loaded. Please refresh the page.");
  }

  // SECURITY: Validate required inputs
  validateInputs({ styleEmails, incomingEmail }, ['styleEmails', 'incomingEmail']);

  // SECURITY: Sanitize all inputs
  const safeStyleEmails = sanitizeInput(styleEmails, INPUT_LIMITS.styleEmails);
  const safeIncomingEmail = sanitizeInput(incomingEmail, INPUT_LIMITS.incomingEmail);
  const safeReplyIntent = sanitizeInput(replyIntent || '', INPUT_LIMITS.replyIntent);

  const userPrompt = `=== USER'S WRITING STYLE EXAMPLES ===
Study these emails/messages carefully. Note their greeting style, tone, sentence structure, vocabulary, and sign-off:

${safeStyleEmails}

=== EMAIL TO REPLY TO ===
${safeIncomingEmail}

=== REPLY GUIDANCE ===${safeReplyIntent ? `
User's intent: ${safeReplyIntent}` : `
(No specific intent provided - analyze the incoming email and craft an appropriate, professional response. Consider:
- What is the sender asking or requesting?
- What would be a helpful, professional reply?
- Keep it polite, concise, and actionable)`}

=== YOUR TASK ===
Write a properly structured email reply that:
1. Includes a Subject line (if the incoming email had one)
2. Opens with an appropriate greeting
3. Addresses everything in the incoming email
4. Communicates the user's intent clearly
5. Sounds EXACTLY like the user wrote it (match their style)
6. Ends with a proper sign-off and name placeholder

IMPORTANT: Output must be a COMPLETE EMAIL with structure:
- Subject: line (if applicable)
- Greeting
- Body paragraphs
- Closing line
- Sign-off + Name

Write the email now:`;

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: userPrompt },
  ];

  try {
    // Use Claude Opus 4.5 with streaming for best quality
    const response = await window.puter.ai.chat(messages, {
      model: "claude-opus-4-5",
      stream: true,
    });

    let fullText = "";

    // Handle streaming response
    if (Symbol.asyncIterator in Object(response)) {
      for await (const part of response as AsyncIterable<{ text?: string }>) {
        if (part?.text) {
          fullText += part.text;
          onChunk(part.text);
        }
      }
      return fullText;
    }

    throw new Error("Expected streaming response");
  } catch (error) {
    console.error("Puter AI streaming error:", error);
    throw error;
  }
}

export async function composeEmailWithPuterStreaming({
  styleEmails,
  topic,
  recipient,
  tone = "professional",
  onChunk,
}: ComposeEmailParams & { onChunk: (text: string) => void }): Promise<string> {
  // Check if Puter is loaded
  if (!window.puter?.ai?.chat) {
    throw new Error("Puter AI is not loaded. Please refresh the page.");
  }

  // SECURITY: Validate required inputs
  validateInputs({ styleEmails, topic }, ['styleEmails', 'topic']);

  // SECURITY: Sanitize all inputs
  const safeStyleEmails = sanitizeInput(styleEmails, INPUT_LIMITS.styleEmails);
  const safeTopic = sanitizeInput(topic, INPUT_LIMITS.topic);
  const safeRecipient = recipient ? sanitizeInput(recipient, INPUT_LIMITS.recipient) : '';

  // Validate tone is one of allowed values
  const allowedTones = ['formal', 'professional', 'casual'] as const;
  const safeTone = allowedTones.includes(tone) ? tone : 'professional';

  const toneGuide = {
    formal: "Use formal language, full sentences, and professional salutations like 'Dear Mr./Ms.'",
    professional: "Balance professionalism with approachability. Use 'Hello' or 'Hi' greetings.",
    casual: "Keep it friendly and conversational. Use casual greetings like 'Hey' or 'Hi'.",
  };

  const userPrompt = `=== USER'S WRITING STYLE EXAMPLES ===
Study these emails/messages carefully. Note their greeting style, tone, sentence structure, vocabulary, and sign-off:

${safeStyleEmails}

=== EMAIL TOPIC ===
${safeTopic}

=== RECIPIENT CONTEXT ===${safeRecipient ? `
Who you're writing to: ${safeRecipient}` : `
(No specific recipient provided - write a general professional email that could be personalized later)`}

=== TONE PREFERENCE ===
${toneGuide[safeTone]}

=== YOUR TASK ===
Write a complete, polished email from scratch that:
1. Has a clear, compelling subject line relevant to the topic
2. Opens with an appropriate greeting matching the user's style
3. States the purpose clearly in the first 1-2 sentences
4. Develops the topic with relevant details in concise paragraphs
5. Includes a clear call-to-action or next steps
6. Sounds EXACTLY like the user wrote it (match their style)
7. Ends with a proper sign-off and "[Your Name]" placeholder

IMPORTANT: Output must be a COMPLETE EMAIL with structure:
- Subject: line
- Greeting
- Body paragraphs (purpose stated early, concise paragraphs)
- Closing line with CTA
- Sign-off + Name

Write the email now:`;

  const messages = [
    { role: "system", content: COMPOSE_SYSTEM_PROMPT },
    { role: "user", content: userPrompt },
  ];

  try {
    // Use Claude Opus 4.5 with streaming for best quality
    const response = await window.puter.ai.chat(messages, {
      model: "claude-opus-4-5",
      stream: true,
    });

    let fullText = "";

    // Handle streaming response
    if (Symbol.asyncIterator in Object(response)) {
      for await (const part of response as AsyncIterable<{ text?: string }>) {
        if (part?.text) {
          fullText += part.text;
          onChunk(part.text);
        }
      }
      return fullText;
    }

    throw new Error("Expected streaming response");
  } catch (error) {
    console.error("Puter AI compose streaming error:", error);
    throw error;
  }
}

