const BlockType = require('../../extension-support/block-type');
const ArgumentType = require('../../extension-support/argument-type');
const Cast = require('../../util/cast');

class VercelAPIExtension {
    constructor(runtime) {
        this.runtime = runtime;
        this.token = '';
        this.teamId = '';
    }

    getInfo() {
        return {
            id: 'vercelapi',
            name: 'Vercel API',
            color1: '#000000',
            color2: '#333333',
            color3: '#111111',
            blocks: [
                {
                    opcode: 'setToken',
                    blockType: BlockType.COMMAND,
                    text: 'set Vercel API token to [TOKEN]',
                    arguments: {
                        TOKEN: {
                            type: ArgumentType.STRING,
                            defaultValue: 'your_vercel_token'
                        }
                    }
                },
                {
                    opcode: 'setTeamId',
                    blockType: BlockType.COMMAND,
                    text: 'set Vercel Team ID to [TEAM_ID] (optional)',
                    arguments: {
                        TEAM_ID: {
                            type: ArgumentType.STRING,
                            defaultValue: ''
                        }
                    }
                },
                '---',
                {
                    opcode: 'getProjectsJSON',
                    blockType: BlockType.REPORTER,
                    text: 'get all projects (names & URLs) as JSON'
                },
                {
                    opcode: 'getProjectNames',
                    blockType: BlockType.REPORTER,
                    text: 'get list of project names'
                },
                {
                    opcode: 'getProjectURL',
                    blockType: BlockType.REPORTER,
                    text: 'get URL of project [PROJECT_NAME]',
                    arguments: {
                        PROJECT_NAME: {
                            type: ArgumentType.STRING,
                            defaultValue: 'my-project'
                        }
                    }
                },
                {
                    opcode: 'getDeploymentsJSON',
                    blockType: BlockType.REPORTER,
                    text: 'get recent deployments (names & URLs) as JSON'
                },
                {
                    opcode: 'getLatestDeploymentURL',
                    blockType: BlockType.REPORTER,
                    text: 'get latest deployment URL for project [PROJECT_NAME]',
                    arguments: {
                        PROJECT_NAME: {
                            type: ArgumentType.STRING,
                            defaultValue: 'my-project'
                        }
                    }
                }
            ]
        };
    }

    setToken(args) {
        this.token = Cast.toString(args.TOKEN).trim();
    }

    setTeamId(args) {
        this.teamId = Cast.toString(args.TEAM_ID).trim();
    }

    async _fetchVercel(endpoint) {
        if (!this.token) {
            return { error: 'No Vercel API token set' };
        }

        const separator = endpoint.includes('?') ? '&' : '?';
        const url = this.teamId
            ? `https://vercel.com${endpoint}${separator}teamId=${encodeURIComponent(this.teamId)}`
            : `https://vercel.com${endpoint}`;

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            if (!response.ok) {
                return { error: data.error?.message || `HTTP ${response.status}` };
            }

            return data;
        } catch (err) {
            return { error: err.message };
        }
    }

    async getProjectsJSON() {
        const data = await this._fetchVercel('/v9/projects');
        if (data.error) return JSON.stringify(data);

        const simplified = (data.projects || []).map(proj => {
            const latestAlias = proj.targets?.production?.alias?.[0] || `${proj.name}.vercel.app`;
            return {
                id: proj.id,
                name: proj.name,
                url: `https://${latestAlias}`,
                framework: proj.framework || 'none'
            };
        });

        return JSON.stringify(simplified);
    }

    async getProjectNames() {
        const data = await this._fetchVercel('/v9/projects');
        if (data.error) return JSON.stringify(data);

        const names = (data.projects || []).map(proj => proj.name);
        return JSON.stringify(names);
    }

    async getProjectURL(args) {
        const targetName = Cast.toString(args.PROJECT_NAME).trim();
        if (!targetName) return '';

        const data = await this._fetchVercel(`/v9/projects/${encodeURIComponent(targetName)}`);
        if (data.error) return `Error: ${data.error}`;

        const alias = data.targets?.production?.alias?.[0] || data.alias?.[0]?.domain;
        return alias ? `https://${alias}` : `https://${data.name}.vercel.app`;
    }

    async getDeploymentsJSON() {
        const data = await this._fetchVercel('/v6/deployments?limit=20');
        if (data.error) return JSON.stringify(data);

        const simplified = (data.deployments || []).map(dep => ({
            name: dep.name,
            url: `https://${dep.url}`,
            state: dep.state,
            created: new Date(dep.created).toISOString()
        }));

        return JSON.stringify(simplified);
    }

    async getLatestDeploymentURL(args) {
        const targetName = Cast.toString(args.PROJECT_NAME).trim();
        const query = targetName ? `?app=${encodeURIComponent(targetName)}&limit=1` : '?limit=1';

        const data = await this._fetchVercel(`/v6/deployments${query}`);
        if (data.error) return `Error: ${data.error}`;

        const latest = data.deployments?.[0];
        return latest ? `https://${latest.url}` : 'No deployments found';
    }
}

module.exports = VercelAPIExtension;
