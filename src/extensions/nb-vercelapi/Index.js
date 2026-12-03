const BlockType = require('../../extension-support/block-type');
const ArgumentType = require('../../extension-support/argument-type');
const Cast = require('../../util/cast');

class VercelAPIExtension {
    constructor(runtime) {
        this.runtime = runtime;
        this.token = '';
        this.teamId = '';

        this.extraBlocks = [
            // Projects
            ['getProjectDetails', 'get project details for [PROJECT]', '/v9/projects/:PROJECT', ['PROJECT']],
            ['getProjectDomains', 'get domains for project [PROJECT]', '/v9/projects/:PROJECT/domains', ['PROJECT']],
            ['getProjectEnvVariables', 'get environment variable metadata for project [PROJECT]', '/v9/projects/:PROJECT/env', ['PROJECT']],
            ['getProjectDomainDetails', 'get project domain [DOMAIN] for [PROJECT]', '/v9/projects/:PROJECT/domains/:DOMAIN', ['PROJECT', 'DOMAIN']],
            ['getCustomEnvironments', 'get custom environments for [PROJECT]', '/v9/projects/:PROJECT/custom-environments', ['PROJECT']],
            ['getCustomEnvironmentDetails', 'get custom environment [ENV_ID] for [PROJECT]', '/v9/projects/:PROJECT/custom-environments/:ENV_ID', ['PROJECT', 'ENV_ID']],
            ['getProjectMembers', 'get members of project [PROJECT]', '/v1/projects/:PROJECT/members', ['PROJECT']],
            ['getProjectChecks', 'get checks for project [PROJECT]', '/v1/projects/:PROJECT/checks', ['PROJECT']],
            ['getProjectRoutes', 'get routing rules for project [PROJECT]', '/v1/projects/:PROJECT/routes', ['PROJECT']],
            ['getProjectDeployments', 'get deployments for project [PROJECT]', '/v6/deployments?app=:PROJECT', ['PROJECT']],

            // Deployments
            ['getDeploymentDetails', 'get deployment details for [DEPLOYMENT]', '/v13/deployments/:DEPLOYMENT', ['DEPLOYMENT']],
            ['getDeploymentEvents', 'get events for deployment [DEPLOYMENT]', '/v3/deployments/:DEPLOYMENT/events', ['DEPLOYMENT']],
            ['getDeploymentFiles', 'get files for deployment [DEPLOYMENT]', '/v6/deployments/:DEPLOYMENT/files', ['DEPLOYMENT']],
            ['getDeploymentAliases', 'get aliases for deployment [DEPLOYMENT]', '/v2/deployments/:DEPLOYMENT/aliases', ['DEPLOYMENT']],
            ['getDeploymentChecks', 'get checks for deployment [DEPLOYMENT]', '/v1/deployments/:DEPLOYMENT/checks', ['DEPLOYMENT']],

            // Domains
            ['getAllDomains', 'get all account domains', '/v5/domains', []],
            ['getDomainDetails', 'get details for domain [DOMAIN]', '/v5/domains/:DOMAIN', ['DOMAIN']],
            ['getDomainConfig', 'get configuration for domain [DOMAIN]', '/v6/domains/:DOMAIN/config', ['DOMAIN']],
            ['getDNSRecords', 'get DNS records for domain [DOMAIN]', '/v4/domains/:DOMAIN/records', ['DOMAIN']],
            ['getDomainTransferStatus', 'get transfer status for domain [DOMAIN]', '/v1/domains/:DOMAIN/transfer', ['DOMAIN']],
            ['getSupportedTLDs', 'get supported domain extensions', '/v1/domains/tlds', []],
            ['getDomainAvailability', 'get availability for domain [DOMAIN]', '/v5/domains/:DOMAIN/availability', ['DOMAIN']],

            // Teams and users
            ['getTeams', 'get all teams', '/v2/teams', []],
            ['getTeamDetails', 'get details for team [TEAM]', '/v2/teams/:TEAM', ['TEAM']],
            ['getTeamMembers', 'get members of team [TEAM]', '/v2/teams/:TEAM/members', ['TEAM']],
            ['getCurrentUser', 'get current Vercel user', '/v2/user', []],
            ['getUserEvents', 'get recent user events', '/v3/events', []],
            ['getUserEventTypes', 'get available user event types', '/v3/events/types', []],

            // Aliases
            ['getAliases', 'get all deployment aliases', '/v4/aliases', []],
            ['getAliasDetails', 'get details for alias [ALIAS]', '/v4/aliases/:ALIAS', ['ALIAS']],

            // Edge Config
            ['getEdgeConfigs', 'get all Edge Configs', '/v1/edge-config', []],
            ['getEdgeConfigDetails', 'get Edge Config [CONFIG_ID]', '/v1/edge-config/:CONFIG_ID', ['CONFIG_ID']],
            ['getEdgeConfigItems', 'get items from Edge Config [CONFIG_ID]', '/v1/edge-config/:CONFIG_ID/items', ['CONFIG_ID']],
            ['getEdgeConfigSchema', 'get schema of Edge Config [CONFIG_ID]', '/v1/edge-config/:CONFIG_ID/schema', ['CONFIG_ID']],

            // Log drains
            ['getLogDrains', 'get all log drains', '/v1/drains', []],
            ['getLogDrainDetails', 'get log drain [DRAIN_ID]', '/v1/drains/:DRAIN_ID', ['DRAIN_ID']],

            // Feature flags
            ['getFeatureFlags', 'get feature flags for project [PROJECT]', '/v1/projects/:PROJECT/feature-flags', ['PROJECT']],
            ['getFeatureFlagDetails', 'get feature flag [FLAG] for project [PROJECT]', '/v1/projects/:PROJECT/feature-flags/:FLAG', ['PROJECT', 'FLAG']],
            ['getFeatureFlagVersions', 'get versions of flag [FLAG] for project [PROJECT]', '/v1/projects/:PROJECT/feature-flags/:FLAG/versions', ['PROJECT', 'FLAG']],

            // Checks
            ['getCheckDetails', 'get check [CHECK_ID] for project [PROJECT]', '/v1/projects/:PROJECT/checks/:CHECK_ID', ['PROJECT', 'CHECK_ID']],
            ['getCheckRuns', 'get runs for check [CHECK_ID] in project [PROJECT]', '/v1/projects/:PROJECT/checks/:CHECK_ID/runs', ['PROJECT', 'CHECK_ID']],

            // Routing
            ['getProjectRouteVersions', 'get routing rule versions for [PROJECT]', '/v1/projects/:PROJECT/routes/versions', ['PROJECT']],
            ['getBulkRedirects', 'get bulk redirects for project [PROJECT]', '/v1/projects/:PROJECT/bulk-redirects', ['PROJECT']],
            ['getBulkRedirectHistory', 'get redirect history for project [PROJECT]', '/v1/projects/:PROJECT/bulk-redirects/history', ['PROJECT']],

            // Integrations
            ['getIntegrationConfigurations', 'get integration configurations', '/v1/integrations/configurations', []],

            // Deployment filters
            ['getDeploymentsByState', 'get deployments with state [STATE]', '/v6/deployments?state=:STATE', ['STATE']],
            ['getDeploymentsByTarget', 'get deployments with target [TARGET]', '/v6/deployments?target=:TARGET', ['TARGET']],
            ['getLimitedProjectDeployments', 'get [LIMIT] deployments for project [PROJECT]', '/v6/deployments?projectId=:PROJECT&limit=:LIMIT', ['PROJECT', 'LIMIT']]
        ];

        for (const block of this.extraBlocks) {
            this[block[0]] = async args => {
                return this._extraRequest(block, args);
            };
        }
    }

    getInfo() {
        const originalBlocks = [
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
        ];

        const extraBlocks = this.extraBlocks.map(block => {
            const args = {};

            for (const field of block[3]) {
                args[field] = {
                    type: ArgumentType.STRING,
                    defaultValue: ''
                };
            }

            return {
                opcode: block[0],
                blockType: BlockType.REPORTER,
                text: block[1],
                arguments: args
            };
        });

        return {
            id: 'vercelapi',
            name: 'Vercel API',
            color1: '#000000',
            color2: '#333333',
            color3: '#111111',
            blocks: originalBlocks.concat([
                '---',
                ...extraBlocks
            ])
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
            ? `https://api.vercel.com${endpoint}${separator}teamId=${encodeURIComponent(this.teamId)}`
            : `https://api.vercel.com${endpoint}`;

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    error: data.error?.message || `HTTP ${response.status}`
                };
            }

            return data;
        } catch (err) {
            return { error: err.message };
        }
    }

    async _extraRequest(block, args) {
        let endpoint = block[2];

        for (const field of block[3]) {
            const value = Cast.toString(args[field]).trim();

            if (!value) {
                return JSON.stringify({
                    error: `Missing argument: ${field}`
                });
            }

            endpoint = endpoint.replace(
                `:${field}`,
                encodeURIComponent(value)
            );
        }

        const data = await this._fetchVercel(endpoint);
        return JSON.stringify(data);
    }

    async getProjectsJSON() {
        const data = await this._fetchVercel('/v9/projects');

        if (data.error) return JSON.stringify(data);

        const simplified = (data.projects || []).map(proj => {
            const alias =
                proj.targets?.production?.alias?.[0] ||
                `${proj.name}.vercel.app`;

            return {
                id: proj.id,
                name: proj.name,
                url: `https://${alias}`,
                framework: proj.framework || 'none'
            };
        });

        return JSON.stringify(simplified);
    }

    async getProjectNames() {
        const data = await this._fetchVercel('/v9/projects');

        if (data.error) return JSON.stringify(data);

        return JSON.stringify(
            (data.projects || []).map(proj => proj.name)
        );
    }

    async getProjectURL(args) {
        const targetName = Cast.toString(args.PROJECT_NAME).trim();

        if (!targetName) return '';

        const data = await this._fetchVercel(
            `/v9/projects/${encodeURIComponent(targetName)}`
        );

        if (data.error) return `Error: ${data.error}`;

        const alias =
            data.targets?.production?.alias?.[0] ||
            data.alias?.[0]?.domain;

        return alias
            ? `https://${alias}`
            : `https://${data.name}.vercel.app`;
    }

    async getDeploymentsJSON() {
        const data = await this._fetchVercel(
            '/v6/deployments?limit=20'
        );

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

        const query = targetName
            ? `?app=${encodeURIComponent(targetName)}&limit=1`
            : '?limit=1';

        const data = await this._fetchVercel(`/v6/deployments${query}`);

        if (data.error) return `Error: ${data.error}`;

        const latest = data.deployments?.[0];

        return latest
            ? `https://${latest.url}`
            : 'No deployments found';
    }
}

module.exports = VercelAPIExtension;
