import { AppId } from '../types';
import { SeedEdit } from './seeds';

/**
 * A hardcoded stand-in for the Devin API, for demo purposes.
 *
 * This is NOT a model. It keyword-matches the user's message and returns a
 * canned reply plus a set of anchored edits. The edits themselves are real —
 * they're applied to the file's *current* source and produce a genuine diff, so
 * everything downstream (Changes tab, apply, live preview, compile check)
 * behaves exactly as it would with a real agent behind it.
 *
 * Swapping in a real backend means replacing `respond()` and nothing else:
 * ChatPanel only depends on the `ResponderResult` shape.
 */

interface Intent {
  /** All of these must appear somewhere in the message (case-insensitive). */
  any: string[];
  appId: AppId;
  reply: string;
  summary: string;
  path: string;
  edits: SeedEdit[];
}

const INTENTS: Intent[] = [
  {
    any: ['export', 'csv', 'download'],
    appId: 'kyc-review',
    path: 'src/applications/kyc-review/KYCList.tsx',
    reply:
      "I'll add a CSV export to the KYC queue. It serialises the currently filtered records — so whatever the reviewer has narrowed to is what gets exported — and triggers a client-side download.",
    summary: 'Add CSV export for the filtered KYC queue',
    edits: [
      {
        anchor: `  const getInitials = (name: string) => {`,
        replacement: `  const exportCsv = () => {
    const header = ['Name', 'Email', 'Country', 'Risk', 'Status', 'Submitted'];
    const rows = filteredRecords.map(r => [
      r.applicantName,
      r.applicantEmail,
      r.country,
      r.riskLevel,
      r.verificationStatus,
      new Date(r.submittedDate).toISOString(),
    ]);
    const csv = [header, ...rows]
      .map(row => row.map(cell => \`"\${String(cell).replace(/"/g, '""')}"\`).join(','))
      .join('\\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kyc-queue.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const getInitials = (name: string) => {`,
      },
      {
        anchor: `              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>`,
        replacement: `              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>

            <button
              onClick={exportCsv}
              disabled={filteredRecords.length === 0}
              className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors duration-150 ease-crisp hover:text-foreground disabled:opacity-40"
            >
              Export CSV
            </button>`,
      },
    ],
  },

  {
    any: ['column', 'assigned', 'reviewer', 'owner'],
    appId: 'kyc-review',
    path: 'src/applications/kyc-review/KYCList.tsx',
    reply:
      "Added an Assigned To column so reviewers can see ownership without opening each record. It reads the `assignedTo` field that's already on KYCRecord.",
    summary: 'Show the assigned reviewer as a column in the KYC table',
    edits: [
      {
        anchor: `                <th className="label-mono px-4 py-3 text-left">Status</th>`,
        replacement: `                <th className="label-mono px-4 py-3 text-left">Status</th>
                <th className="label-mono px-4 py-3 text-left">Assigned To</th>`,
      },
      {
        anchor: `                  <td className="py-3 px-4">
                    <span className={\`badge \${statusColors[record.verificationStatus]}\`}>
                      {statusLabels[record.verificationStatus]}
                    </span>
                  </td>`,
        replacement: `                  <td className="py-3 px-4">
                    <span className={\`badge \${statusColors[record.verificationStatus]}\`}>
                      {statusLabels[record.verificationStatus]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {record.assignedTo}
                  </td>`,
      },
    ],
  },

  {
    any: ['stat', 'metric', 'tile', 'kpi'],
    appId: 'refunds',
    path: 'src/applications/refunds/RefundsDashboard.tsx',
    reply:
      "Added an approval-rate tile to the refunds stat band. It's derived from the request list rather than the mock stats object, so it stays correct as the data changes.",
    summary: 'Add an approval-rate stat tile to the refunds dashboard',
    edits: [
      {
        anchor: `      </StatBand>`,
        replacement: `        <StatTile
          label="Approval Rate"
          value={
            requests.length > 0
              ? \`\${Math.round((requests.filter(r => r.status === 'approved' || r.status === 'processed').length / requests.length) * 100)}%\`
              : '—'
          }
          note="Approved or processed"
          noteTone="success"
        />
      </StatBand>`,
      },
    ],
  },

  {
    any: ['disable', 'bulk', 'kill', 'panic'],
    appId: 'feature-flags',
    path: 'src/applications/feature-flags/FeatureFlagsPanel.tsx',
    reply:
      "Added a kill switch next to Create Flag. It logs the flags it would disable — wire it to your flag service when you're ready. I kept it disabled when nothing is enabled so it can't fire on an empty set.",
    summary: 'Add a bulk disable-all kill switch to the feature flags panel',
    edits: [
      {
        anchor: `          <button className="btn-primary flex items-center gap-2 ml-4">
            <Plus size={16} />
            Create Flag
          </button>`,
        replacement: `          <button
            onClick={() => {
              const enabled = flags.filter(f => f.enabled);
              console.log('Disabling all flags:', enabled.map(f => f.key));
            }}
            disabled={enabledCount === 0}
            className="font-mono text-xs uppercase tracking-wider text-critical transition-opacity duration-150 ease-crisp hover:opacity-70 disabled:opacity-40 ml-4"
          >
            Disable All
          </button>

          <button className="btn-primary flex items-center gap-2 ml-4">
            <Plus size={16} />
            Create Flag
          </button>`,
      },
    ],
  },
];

export interface ResponderResult {
  reply: string;
  patch?: {
    path: string;
    appId: AppId;
    summary: string;
    draft: string;
  };
}

const CAPABILITIES = `I'm a scripted stand-in for the Devin API — this build has no model behind it.

I can make these changes for real:
  • "export the queue to CSV"      → KYC Review
  • "show who each case is assigned to" → KYC Review
  • "add an approval rate stat"    → Refunds
  • "add a kill switch"            → Feature Flags

Anything else and I'll just say this again.`;

/**
 * Match a message to a canned change and build the patch against `currentSource`.
 *
 * Patching current source rather than the on-disk original means proposals stack
 * correctly on top of edits and previously applied patches — the same property a
 * real agent needs.
 */
export function respond(
  appId: AppId,
  message: string,
  currentSource: (path: string) => string
): ResponderResult {
  const text = message.toLowerCase();

  const intent = INTENTS.find(
    (i) => i.appId === appId && i.any.some((word) => text.includes(word))
  );

  if (!intent) {
    const others = INTENTS.filter((i) => i.appId !== appId && i.any.some((w) => text.includes(w)));
    if (others.length > 0) {
      return {
        reply: `I can do that, but not from here — that change belongs to the ${others[0].appId} app. Open it from the dashboard and ask again.`,
      };
    }
    return { reply: CAPABILITIES };
  }

  let draft = currentSource(intent.path);
  if (!draft) {
    return { reply: `I couldn't read ${intent.path} — the file may have moved.` };
  }

  for (const edit of intent.edits) {
    // Same match-exactly-once contract the seed patches use: refuse rather than
    // risk patching the wrong location.
    if (draft.split(edit.anchor).length - 1 !== 1) {
      return {
        reply: `I tried to make that change but the code has moved on — I couldn't find a unique place to apply it in ${intent.path.split('/').pop()}. If you've edited that file, revert or save your changes and ask again.`,
      };
    }
    draft = draft.replace(edit.anchor, edit.replacement);
  }

  return {
    reply: intent.reply,
    patch: { path: intent.path, appId: intent.appId, summary: intent.summary, draft },
  };
}
