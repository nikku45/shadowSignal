import { GoogleGenerativeAI } from '@google/generative-ai';
import wordData from '../data/words.json';

class AIService {
    private genAI: GoogleGenerativeAI | null = null;
    private model: any = null;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (apiKey) {
            this.genAI = new GoogleGenerativeAI(apiKey);
            this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
        } else {
            console.warn(' GEMINI_API_KEY not found. Using fallback word dataset.');
        }
    }

    /**
     * Generate a single word for Infiltrator mode
     * Falls back to local dataset if API fails
     */
    async generateWord(): Promise<string> {
        if (!this.model) {
            return this.getFallbackWord();
        }

        try {
            const prompt = `Generate a single common English word suitable for a social deduction game. 
The word should be:
- A concrete noun (object, animal, place, profession, etc.)
- Easy to describe without saying it directly
- Appropriate for all ages
- One or two words maximum

Respond with ONLY the word, nothing else.`;

            const result = await Promise.race([
                this.model.generateContent(prompt),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Timeout')), 10000)
                )
            ]);

            const response = await (result as any).response;
            const text = response.text().trim();

            // Validate response
            if (text && text.split(' ').length <= 2) {
                console.log(' AI generated word:', text);
                return text;
            } else {
                console.warn('  Invalid AI response, using fallback');
                return this.getFallbackWord();
            }
        } catch (error) {
            console.error(' AI word generation failed:', error);
            return this.getFallbackWord();
        }
    }

    /**
     * Generate a word pair for Spy mode
     * Returns { agentWord, spyWord } where words are similar but distinct
     */
    async generateSpyWordPair(): Promise<{ agentWord: string; spyWord: string }> {
        if (!this.model) {
            return this.getFallbackSpyPair();
        }

        try {
            const prompt = `Generate two similar but distinct English words for a spy game.
Requirements:
- Both should be concrete nouns
- They should be related or similar in concept
- But NOT the same thing
- Easy to confuse when described vaguely
- Appropriate for all ages

Examples:
- Beach / Island
- Guitar / Piano
- Doctor / Nurse
- Thunder / Lightning

Respond in this EXACT format:
AGENT: [word]
SPY: [word]`;

            const result = await Promise.race([
                this.model.generateContent(prompt),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Timeout')), 10000)
                )
            ]);

            const response = await (result as any).response;
            const text = response.text().trim();

            // Parse response
            const agentMatch = text.match(/AGENT:\s*(.+)/i);
            const spyMatch = text.match(/SPY:\s*(.+)/i);

            if (agentMatch && spyMatch) {
                const agentWord = agentMatch[1].trim();
                const spyWord = spyMatch[1].trim();
                console.log(' AI generated spy pair:', { agentWord, spyWord });
                return { agentWord, spyWord };
            } else {
                console.warn(' Invalid AI response format, using fallback');
                return this.getFallbackSpyPair();
            }
        } catch (error) {
            console.error('AI spy pair generation failed:', error);
            return this.getFallbackSpyPair();
        }
    }

    /**
     * Get a random word from local dataset
     */
    private getFallbackWord(): string {
        const domains = Object.keys(wordData.domains);
        const randomDomain = domains[Math.floor(Math.random() * domains.length)];
        const words = (wordData.domains as any)[randomDomain].words;
        const randomWord = words[Math.floor(Math.random() * words.length)];
        console.log('📚 Using fallback word:', randomWord);
        return randomWord;
    }

    /**
     * Get a random spy word pair from local dataset
     */
    private getFallbackSpyPair(): { agentWord: string; spyWord: string } {
        const domains = Object.keys(wordData.domains);
        const randomDomain = domains[Math.floor(Math.random() * domains.length)];
        const spyPairs = (wordData.domains as any)[randomDomain].spyPairs;
        const randomPair = spyPairs[Math.floor(Math.random() * spyPairs.length)];
        console.log('📚 Using fallback spy pair:', randomPair);
        return { agentWord: randomPair.agent, spyWord: randomPair.spy };
    }
}

export default new AIService();
