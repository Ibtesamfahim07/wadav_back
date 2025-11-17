// src/utils/markdownParser.js
// Backend Markdown Parser - Convert markdown to JSON blocks

/**
 * Parse markdown content into structured blocks
 * @param {string} markdown - Raw markdown text
 * @returns {{blocks: Array, plainText: string}} - Parsed blocks and plain text
 */
export const parseMarkdownContent = (markdown) => {
  if (!markdown) return { blocks: [], plainText: '' };

  const lines = markdown.split('\n');
  const blocks = [];
  let plainText = '';
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip empty lines
    if (!trimmed) {
      i++;
      continue;
    }

    // H1: # Heading
    if (trimmed.startsWith('# ') && !trimmed.startsWith('# ')) {
      const content = trimmed.slice(2).trim();
      blocks.push({
        type: 'h1',
        content: processInlineMarkdown(content),
        rawMarkdown: line,
      });
      plainText += content + '\n';
      i++;
    }
    // H2: ## Heading
    else if (trimmed.startsWith('## ') && !trimmed.startsWith('### ')) {
      const content = trimmed.slice(3).trim();
      blocks.push({
        type: 'h2',
        content: processInlineMarkdown(content),
        rawMarkdown: line,
      });
      plainText += content + '\n';
      i++;
    }
    // H3: ### Heading
    else if (trimmed.startsWith('### ')) {
      const content = trimmed.slice(4).trim();
      blocks.push({
        type: 'h3',
        content: processInlineMarkdown(content),
        rawMarkdown: line,
      });
      plainText += content + '\n';
      i++;
    }
    // Blockquote: >
    else if (trimmed.startsWith('> ')) {
      const content = trimmed.slice(2).trim();
      blocks.push({
        type: 'blockquote',
        content: processInlineMarkdown(content),
        rawMarkdown: line,
      });
      plainText += content + '\n';
      i++;
    }
    // Image: ![alt](url)
    else if (trimmed.match(/^!\[.*?\]\(.*?\)$/)) {
      const match = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (match) {
        blocks.push({
          type: 'image',
          content: JSON.stringify({ alt: match[1], src: match[2] }),
          rawMarkdown: line,
        });
      }
      i++;
    }
    // Unordered list: - item
    else if (trimmed.startsWith('- ')) {
      const listItems = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        const itemText = lines[i].trim().slice(2).trim();
        listItems.push(processInlineMarkdown(itemText));
        i++;
      }
      blocks.push({
        type: 'ul',
        content: JSON.stringify(listItems),
        rawMarkdown: listItems.join('\n'),
      });
      plainText += listItems.join('\n') + '\n';
    }
    // Ordered list: 1. item
    else if (trimmed.match(/^\d+\.\s/)) {
      const listItems = [];
      while (i < lines.length && lines[i].trim().match(/^\d+\.\s/)) {
        const itemText = lines[i].trim().replace(/^\d+\.\s/, '');
        listItems.push(processInlineMarkdown(itemText));
        i++;
      }
      blocks.push({
        type: 'ol',
        content: JSON.stringify(listItems),
        rawMarkdown: listItems.join('\n'),
      });
      plainText += listItems.join('\n') + '\n';
    }
    // Paragraph
    else {
      blocks.push({
        type: 'p',
        content: processInlineMarkdown(trimmed),
        rawMarkdown: line,
      });
      plainText += trimmed + '\n';
      i++;
    }
  }

  return { blocks, plainText };
};

/**
 * Process inline markdown formatting
 * Converts **bold**, *italic*, [links](url), etc to HTML
 * @param {string} text - Text with inline markdown
 * @returns {string} - Text with HTML formatting
 */
export const processInlineMarkdown = (text) => {
  if (!text) return '';

  // Bold and italic: ***text*** or **_text_**
  text = text.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  text = text.replace(/\*\*_(.+?)_\*\*/g, '<strong><em>$1</em></strong>');
  text = text.replace(/_\*\*(.+?)\*\*_/g, '<strong><em>$1</em></strong>');

  // Bold: **text**
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Italic: *text* or _text_
  text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
  text = text.replace(/_(.+?)_/g, '<em>$1</em>');

  // Links: [text](url)
  text = text.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-blue-600 hover:underline" target="_blank">$1</a>');

  return text;
};

/**
 * Convert JSON blocks back to markdown
 * Used for editing posts
 * @param {Array} blocks - Array of content blocks
 * @returns {string} - Markdown string
 */
export const contentToMarkdown = (blocks) => {
  if (!Array.isArray(blocks)) return '';

  return blocks
    .map((block) => {
      if (!block || !block.type) return '';

      switch (block.type) {
        case 'h1':
          return `# ${stripHtmlTags(block.content)}`;
        case 'h2':
          return `## ${stripHtmlTags(block.content)}`;
        case 'h3':
          return `### ${stripHtmlTags(block.content)}`;
        case 'p':
          return stripHtmlTags(block.content);
        case 'blockquote':
          return `> ${stripHtmlTags(block.content)}`;
        case 'ul': {
          try {
            const items = JSON.parse(block.content);
            if (!Array.isArray(items)) return '';
            return items.map((item) => `- ${stripHtmlTags(item)}`).join('\n');
          } catch {
            return '';
          }
        }
        case 'ol': {
          try {
            const items = JSON.parse(block.content);
            if (!Array.isArray(items)) return '';
            return items.map((item, idx) => `${idx + 1}. ${stripHtmlTags(item)}`).join('\n');
          } catch {
            return '';
          }
        }
        case 'image': {
          try {
            const { alt, src } = JSON.parse(block.content);
            return `![${alt}](${src})`;
          } catch {
            return '';
          }
        }
        default:
          return '';
      }
    })
    .join('\n\n');
};

/**
 * Remove HTML tags from string
 * @param {string} html - HTML string
 * @returns {string} - Plain text
 */
const stripHtmlTags = (html) => {
  if (!html) return '';
  return html
    .replace(/<strong>/g, '**')
    .replace(/<\/strong>/g, '**')
    .replace(/<em>/g, '*')
    .replace(/<\/em>/g, '*')
    .replace(/<a href="(.+?)".*?>(.+?)<\/a>/g, '[$2]($1)')
    .replace(/<[^>]*>/g, '');
};

/**
 * Parse stored content - handles both JSON and plain text
 * @param {string} content - Content from database
 * @returns {Array} - Array of content blocks
 */
export const parseStoredContent = (content) => {
  if (!content) return [];

  try {
    // Try parsing as JSON blocks
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.type) {
      return parsed;
    }
  } catch {
    // If not JSON, treat as plain markdown and parse
    const { blocks } = parseMarkdownContent(content);
    return blocks;
  }

  return [];
};

/**
 * Validate markdown syntax
 * @param {string} markdown - Markdown to validate
 * @returns {{valid: boolean, errors: Array}} - Validation result
 */
export const validateMarkdownSyntax = (markdown) => {
  const errors = [];

  if (!markdown?.trim()) {
    errors.push('Content cannot be empty');
    return { valid: false, errors };
  }

  try {
    const { blocks } = parseMarkdownContent(markdown);
    if (blocks.length === 0) {
      errors.push('No valid content blocks found');
    }
  } catch (error) {
    errors.push(`Parse error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Extract plain text from content
 * @param {string} content - Content (markdown or JSON)
 * @param {number} maxLength - Maximum length of extracted text
 * @returns {string} - Plain text preview
 */
export const extractPlainText = (content, maxLength = 200) => {
  let plainText = '';

  try {
    const blocks = parseStoredContent(content);
    for (const block of blocks) {
      if (['p', 'h1', 'h2', 'h3'].includes(block.type)) {
        const text = stripHtmlTags(block.content);
        plainText += text + ' ';
      }
      if (plainText.length >= maxLength) break;
    }
  } catch {
    plainText = stripHtmlTags(content);
  }

  return plainText.substring(0, maxLength).trim() + (plainText.length > maxLength ? '...' : '');
};

/**
 * Calculate reading time in minutes
 * @param {string} content - Content to analyze
 * @returns {number} - Estimated reading time in minutes
 */
export const calculateReadingTime = (content) => {
  const plainText = extractPlainText(content, 999999);
  const wordCount = plainText.split(/\s+/).length;
  const readingTimeMinutes = Math.ceil(wordCount / 200); // Average 200 words per minute
  return Math.max(1, readingTimeMinutes);
};

/**
 * Generate table of contents from content
 * @param {string} content - Content (markdown or JSON)
 * @returns {Array} - TOC items with id, text, and level
 */
export const generateTableOfContents = (content) => {
  const toc = [];

  try {
    const blocks = parseStoredContent(content);
    let headingCount = 0;

    blocks.forEach((block) => {
      if (['h1', 'h2', 'h3'].includes(block.type)) {
        headingCount++;
        const text = stripHtmlTags(block.content);
        const id = `heading-${headingCount}`;
        const level = parseInt(block.type.charAt(1));

        toc.push({ id, text, level });
      }
    });
  } catch (error) {
    console.error('Error generating TOC:', error);
  }

  return toc;
};