class gardener {
    constructor({github_token, owner, repo, app_name, messages, debug = false}) {
        this.domain = 'https://api.github.com';
        this.owner = owner;
        this.repo = repo;
        this.debug = debug;
        this.messages = messages || [
            "🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱🌱",
            "I need to mow the lawn.",
            "What, did I ruin the lawn?",
            "He gets busy picking weeds and tending to the lawn.",
            "Let's meet at the public lawn tomorrow.",
            "After finishing it, I'll start on the lawn.",
            "But if I water the lawn, the grass will grow.",
            "We hired a man to mow the lawn.",
            "The lawn in the front yard is kept very neat.",
            "Did you cut my lawn a few weeks ago?",
            "Do not put off lawn treatment.",
            "Our lawn will be mowed twice a month.",
            "I want my lawn mower back.",
            "I'm trying to do my lawn!",
            "I'm gonna check the lawn again.",
            "The lawn was checkered with sunlight and shade.",
            "The gardener trim the lawn evenly.",
            "Your lawn looks fantastic.",
            "Let me know about your lawns."
        ];
        this.headers = {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `token ${github_token}`,
            'User-Agent': app_name
        };
    }

    log(message, data) {
        if (this.debug) {
            console.log(`[gardener] ${message}`, data || '');
        }
    }

    async request(url, options = {}) {
        try {
            this.log(`Request: ${options.method || 'GET'} ${url}`);

            const response = await fetch(url, {
                method: options.method || 'GET',
                headers: this.headers,
                body: options.body ? JSON.stringify(options.body) : undefined
            });

            if (!response.ok) {
                throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            this.log('Response:', data);

            return data;
        } catch (error) {
            console.error(`Request failed: ${error.message}`);
            throw error;
        }
    }

    getRandomMessage() {
        return this.messages[Math.floor(Math.random() * this.messages.length)];
    }

    async get_master() {
        const data = await this.request(
            `${this.domain}/repos/${this.owner}/${this.repo}/branches/master`
        );
        this.commit_sha = data?.commit?.sha;
        if (!this.commit_sha) {
            throw new Error('Failed to get commit SHA from master branch');
        }
    }

    async get_tree() {
        const data = await this.request(
            `${this.domain}/repos/${this.owner}/${this.repo}/git/trees/${this.commit_sha}`
        );
        this.tree = data?.tree;
        if (!this.tree) {
            throw new Error('Failed to get tree from commit');
        }
    }

    async create_tree() {
        const data = await this.request(
            `${this.domain}/repos/${this.owner}/${this.repo}/git/trees`,
            {
                method: 'POST',
                body: { tree: this.tree }
            }
        );
        this.new_tree_sha = data?.sha;
        if (!this.new_tree_sha) {
            throw new Error('Failed to create tree');
        }
    }

    async create_commit() {
        const data = await this.request(
            `${this.domain}/repos/${this.owner}/${this.repo}/git/commits`,
            {
                method: 'POST',
                body: {
                    message: this.getRandomMessage(),
                    tree: this.new_tree_sha
                }
            }
        );
        this.new_commit_sha = data?.sha;
        if (!this.new_commit_sha) {
            throw new Error('Failed to create commit');
        }
    }

    async update_reference() {
        const data = await this.request(
            `${this.domain}/repos/${this.owner}/${this.repo}/git/refs/heads/master`,
            {
                method: 'PATCH',
                body: {
                    sha: this.new_commit_sha,
                    force: false
                }
            }
        );
        this.log('Reference updated successfully', data);
        return data;
    }

    async run() {
        await this.get_master();
        await this.get_tree();
        await this.create_tree();
        await this.create_commit();
        await this.update_reference();
    }
}

module.exports = gardener;