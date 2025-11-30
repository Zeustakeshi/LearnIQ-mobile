import React from 'react';
import { Platform, Text, View } from 'react-native';

interface MarkdownMessageProps {
    content: string;
}

interface ParsedElement {
    type: 'text' | 'bold' | 'italic' | 'code' | 'heading' | 'list' | 'codeblock' | 'newline';
    content: string;
    level?: number;
    children?: ParsedElement[];
}

// Parse markdown đơn giản
function parseMarkdown(text: string): ParsedElement[] {
    const elements: ParsedElement[] = [];
    const lines = text.split('\n');
    let inCodeBlock = false;
    let codeBlockContent = '';

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Code block
        if (line.trim().startsWith('```')) {
            if (inCodeBlock) {
                elements.push({ type: 'codeblock', content: codeBlockContent.trim() });
                codeBlockContent = '';
                inCodeBlock = false;
            } else {
                inCodeBlock = true;
            }
            continue;
        }

        if (inCodeBlock) {
            codeBlockContent += line + '\n';
            continue;
        }

        // Heading
        if (line.startsWith('###')) {
            elements.push({ type: 'heading', content: line.replace(/^###\s*/, ''), level: 3 });
        } else if (line.startsWith('##')) {
            elements.push({ type: 'heading', content: line.replace(/^##\s*/, ''), level: 2 });
        } else if (line.startsWith('#')) {
            elements.push({ type: 'heading', content: line.replace(/^#\s*/, ''), level: 1 });
        }
        // List
        else if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
            elements.push({ type: 'list', content: line.replace(/^[\s-•]+/, '') });
        } else if (/^\d+\./.test(line.trim())) {
            elements.push({ type: 'list', content: line.replace(/^\d+\.\s*/, '') });
        }
        // Empty line
        else if (line.trim() === '') {
            elements.push({ type: 'newline', content: '' });
        }
        // Regular text with inline formatting
        else {
            elements.push({ type: 'text', content: line, children: parseInline(line) });
        }
    }

    return elements;
}

// Parse inline markdown (bold, italic, code)
function parseInline(text: string): ParsedElement[] {
    const elements: ParsedElement[] = [];
    let currentText = '';
    let i = 0;

    while (i < text.length) {
        // Bold **text**
        if (text.substr(i, 2) === '**') {
            if (currentText) {
                elements.push({ type: 'text', content: currentText });
                currentText = '';
            }
            const endIndex = text.indexOf('**', i + 2);
            if (endIndex !== -1) {
                elements.push({ type: 'bold', content: text.substring(i + 2, endIndex) });
                i = endIndex + 2;
                continue;
            }
        }
        // Italic *text*
        else if (text[i] === '*' && text[i + 1] !== '*') {
            if (currentText) {
                elements.push({ type: 'text', content: currentText });
                currentText = '';
            }
            const endIndex = text.indexOf('*', i + 1);
            if (endIndex !== -1) {
                elements.push({ type: 'italic', content: text.substring(i + 1, endIndex) });
                i = endIndex + 1;
                continue;
            }
        }
        // Code `text`
        else if (text[i] === '`') {
            if (currentText) {
                elements.push({ type: 'text', content: currentText });
                currentText = '';
            }
            const endIndex = text.indexOf('`', i + 1);
            if (endIndex !== -1) {
                elements.push({ type: 'code', content: text.substring(i + 1, endIndex) });
                i = endIndex + 1;
                continue;
            }
        }

        currentText += text[i];
        i++;
    }

    if (currentText) {
        elements.push({ type: 'text', content: currentText });
    }

    return elements.length > 0 ? elements : [{ type: 'text', content: text }];
}

// Render inline elements
function renderInline(elements: ParsedElement[], key: string) {
    return elements.map((el, idx) => {
        const elKey = `${key}-${idx}`;
        switch (el.type) {
            case 'bold':
                return (
                    <Text key={elKey} style={{ fontWeight: 'bold', color: '#1f2937' }}>
                        {el.content}
                    </Text>
                );
            case 'italic':
                return (
                    <Text key={elKey} style={{ fontStyle: 'italic', color: '#1f2937' }}>
                        {el.content}
                    </Text>
                );
            case 'code':
                return (
                    <Text
                        key={elKey}
                        style={{
                            backgroundColor: '#e5e7eb',
                            color: '#dc2626',
                            paddingHorizontal: 4,
                            paddingVertical: 2,
                            borderRadius: 3,
                            fontSize: 14,
                            fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
                        }}>
                        {el.content}
                    </Text>
                );
            default:
                return (
                    <Text key={elKey} style={{ color: '#1f2937' }}>
                        {el.content}
                    </Text>
                );
        }
    });
}

export default function MarkdownMessage({ content }: MarkdownMessageProps) {
    const elements = parseMarkdown(content);

    return (
        <View>
            {elements.map((el, idx) => {
                const key = `md-${idx}`;
                switch (el.type) {
                    case 'heading':
                        const headingSize = el.level === 1 ? 20 : el.level === 2 ? 18 : 16;
                        return (
                            <Text
                                key={key}
                                style={{
                                    fontSize: headingSize,
                                    fontWeight: 'bold',
                                    color: '#1f2937',
                                    marginTop: 8,
                                    marginBottom: 4,
                                }}>
                                {el.content}
                            </Text>
                        );
                    case 'list':
                        return (
                            <View key={key} style={{ flexDirection: 'row', marginVertical: 2 }}>
                                <Text style={{ color: '#1f2937', marginRight: 8 }}>•</Text>
                                <Text style={{ flex: 1, color: '#1f2937', fontSize: 16, lineHeight: 24 }}>
                                    {el.children ? renderInline(el.children, key) : el.content}
                                </Text>
                            </View>
                        );
                    case 'codeblock':
                        return (
                            <View
                                key={key}
                                style={{
                                    backgroundColor: '#1f2937',
                                    padding: 12,
                                    borderRadius: 8,
                                    marginVertical: 8,
                                }}>
                                <Text
                                    style={{
                                        color: '#f3f4f6',
                                        fontSize: 14,
                                        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
                                    }}>
                                    {el.content}
                                </Text>
                            </View>
                        );
                    case 'newline':
                        return <View key={key} style={{ height: 8 }} />;
                    case 'text':
                    default:
                        return (
                            <Text key={key} style={{ fontSize: 16, lineHeight: 24, color: '#1f2937' }}>
                                {el.children ? renderInline(el.children, key) : el.content}
                            </Text>
                        );
                }
            })}
        </View>
    );
}
