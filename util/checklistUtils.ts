type ChecklistBranch = { [key: string]: boolean | ChecklistBranch };

interface ChecklistNode {
    label: string;
    checked: boolean;
    path: string;
    children: ChecklistNode[];
    parent: ChecklistNode | null;
}

// structure for the checklist
const sampleData: ChecklistBranch = {
  settings: {
    notifications: {
      email: true,
      sms: false,
      push: {
        android: false,
        ios: true,
      },
    },
    privacy: {
      location: false,
      camera: true,
      microphone: false,
    },
    security: {
      twoFactorAuth: false,
      backupCodes: true,
    },
  },
  preferences: {
    theme: {
      darkMode: false,
      highContrast: false,
    },
    language: {
      english: true,
      spanish: false,
      nested: {
        regionalDialects: {
          catalan: true,
          quechua: false,
        },
      },
    },
  },
  integrations: {
    slack: false,
    github: {
      issues: true,
      pullRequests: false,
    },
    jira: {
      basic: false,
      advanced: {
        workflows: true,
        automations: false,
      },
    },
  },
};

const transform = (
    data: ChecklistBranch,
    path: string[] = [],
    parent: ChecklistNode | null = null
): ChecklistNode[] => {
    return Object.keys(data).map((key) => {
        const value = (data as ChecklistBranch)[key];
        const cur_path = [...path, key];

        const node: ChecklistNode = {
            label: key,
            checked: false,
            path: cur_path.join('.'),
            children: [] as ChecklistNode[],
            parent: parent,
        };

        if (typeof value === 'boolean') {
            node.checked = value;
        } else {
            const children = transform(value as ChecklistBranch, cur_path, node);
            node.children = children;
            if (children.every((childNode) => childNode.checked)) {
                node.checked = true;
            }
        }
        return node;
    });
};

// Creates a { path: boolean } map from the transformed sampleData (transform(sampleData))
const initCheckedStates = (data: ChecklistNode[]): Record<string, boolean> => {
    let ret: Record<string, boolean> = {};
    const traverse = (nodes: ChecklistNode[]) => {
        nodes.forEach(({ checked, path, children }: ChecklistNode) => {
            ret[path] = checked;
            if (children.length > 0) {
                traverse(children);
            }
        });
    };
    traverse(data);
    return ret;
};

export { sampleData, transform, initCheckedStates };
export type { ChecklistNode };
