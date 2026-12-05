const BlockType = require('../../extension-support/block-type');
const ArgumentType = require('../../extension-support/argument-type');
const Cast = require('../../util/cast');
const formatMessage = require('format-message');

/**
 * Class for the Claude AI built-in VM extension.
 */
class Scratch3ClaudeAI {
    constructor (runtime) {
        /**
         * The runtime instantiating this block package.
         * @type {Runtime}
         */
        this.runtime = runtime;
        this.apiKey = '';
        this.model = 'claude-3-7-sonnet-latest';
        this.systemPrompt = 'You are a helpful assistant.';
        this.history = [];
    }

    /**
     * @returns {object} metadata for this extension and its blocks.
     */
    getInfo () {
        return {
            id: 'claudeai',
            name: formatMessage({
                id: 'claudeai.categoryName',
                default: 'Claude AI',
                description: 'Label for the Claude AI extension category'
            }),
            color1: '#D97757',
            color2: '#B85D40',
            blocks: [
                {
                    opcode: 'setApiKey',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'claudeai.setApiKey',
                        default: 'set Anthropic API key to [KEY]',
                        description: 'Sets the Anthropic API key'
                    }),
                    arguments: {
                        KEY: {
                            type: ArgumentType.STRING,
                            defaultValue: 'sk-ant-...'
                        }
                    }
                },
                {
                    opcode: 'setModel',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'claudeai.setModel',
                        default: 'set Claude model to [MODEL]',
                        description: 'Sets the Claude model ID'
                    }),
                    arguments: {
                        MODEL: {
                            type: ArgumentType.STRING,
                            defaultValue: 'claude-3-7-sonnet-latest'
                        }
                    }
                },
                {
                    opcode: 'setSystemPrompt',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'claudeai.setSystemPrompt',
                        default: 'set system prompt to [SYS]',
                        description: 'Sets the system instructions for Claude'
                    }),
                    arguments: {
                        SYS: {
                            type: ArgumentType.STRING,
                            defaultValue: 'You are a helpful assistant.'
                        }
                    }
                },
                {
                    opcode: 'askClaude',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'claudeai.askClaude',
                        default: 'ask Claude [PROMPT]',
                        description: 'Sends a single prompt to Claude'
                    }),
                    arguments: {
                        PROMPT: {
                            type: ArgumentType.STRING,
                            defaultValue: 'Hello!'
                        }
                    }
                },
                {
                    opcode: 'chatClaude',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'claudeai.chatClaude',
                        default: 'chat with Claude [PROMPT]',
                        description: 'Sends a message to Claude while preserving history'
                    }),
                    arguments: {
                        PROMPT: {
                            type: ArgumentType.STRING,
                            defaultValue: 'Remember my name is Alex.'
                        }
                    }
                },
                {
                    opcode: 'clearHistory',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'claudeai.clearHistory',
                        default: 'clear Claude chat history',
                        description: 'Clears the stored conversation history'
                    })
                }
            ]
        };
    }

    setApiKey (args) {
        this.apiKey = Cast.toString(args.KEY).trim();
    }

    setModel (args) {
        this.model = Cast.toString(args.MODEL).trim();
    }

    setSystemPrompt (args) {
        this.systemPrompt = Cast.toString(args.SYS);
    }

    clearHistory () {
        this.history = [];
    }

    async _sendRequest (messages) {
        if (!this.apiKey) {
            return 'Error: API key not set';
        }

        try {
            const response = await fetch('https://anthropic.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.apiKey,
                    'anthropic-version': '2023-06-01',
                    'anthropic-dangerous-direct-browser-access': 'true'
                },
                body: JSON.stringify({
                    model: this.model,
                    max_tokens: 1024,
                    system: this.systemPrompt,
                    messages: messages
                })
            });

            const data = await response.json();
            if (!response.ok) {
                return `Error: ${(data.error && data.error.message) || response.statusText}`;
            }

            return (data.content && data.content[0] && data.content[0].text) || '';
        } catch (err) {
            return `Fetch Error: ${err.message}`;
        }
    }

    async askClaude (args) {
        const prompt = Cast.toString(args.PROMPT);
        return this._sendRequest([
            {role: 'user', content: prompt}
        ]);
    }

    async chatClaude (args) {
        const prompt = Cast.toString(args.PROMPT);
        this.history.push({role: 'user', content: prompt});

        const reply = await this._sendRequest(this.history);

        if (!reply.startsWith('Error:') && !reply.startsWith('Fetch Error:')) {
            this.history.push({role: 'assistant', content: reply});
        } else {
            // Remove the failed user message so history stays alternating user/assistant
            this.history.pop();
        }

        return reply;
    }
}

module.exports = Scratch3ClaudeAI;
