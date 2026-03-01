import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Custom theme modification to ensure comments are green
const customTheme = { ...(vscDarkPlus as any) };
if (customTheme['comment']) {
  customTheme['comment'] = {
    ...customTheme['comment'],
    color: '#6A9955', // VS Code default green for comments
    fontStyle: 'italic',
  };
} else {
    // Fallback if comment style doesn't exist
    customTheme['comment'] = {
        color: '#6A9955',
        fontStyle: 'italic',
    };
}

interface CodeBlockProps {
  language: string;
  value: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ language, value }) => {
  return (
    <div className="rounded-md overflow-hidden my-4 border border-white/10">
      <div className="bg-gray-800 px-4 py-2 text-xs text-gray-400 flex justify-between items-center border-b border-white/10">
        <span className="uppercase font-mono">{language || 'c'}</span>
        <button 
          onClick={() => navigator.clipboard.writeText(value)}
          className="hover:text-white transition-colors"
        >
          Copy code
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'c'}
        style={customTheme}
        customStyle={{
          margin: 0,
          padding: '1.5rem',
          backgroundColor: '#1E1E1E', // Dark background for code
          fontSize: '0.9rem',
          lineHeight: '1.5',
          fontFamily: '"JetBrains Mono", monospace',
        }}
        wrapLines={true}
        wrapLongLines={true}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};
