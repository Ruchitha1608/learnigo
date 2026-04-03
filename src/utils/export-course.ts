/**
 * Course Export Utility
 * 
 * This module provides comprehensive document export functionality for Course results.
 * Supports multiple formats: PDF, DOCX, TXT, RTF, MD (Markdown), and PPT.
 * 
 * Features:
 * - PDF: Professional formatting with course structure
 * - DOCX: Microsoft Word compatible with proper styling
 * - TXT: Plain text for universal compatibility
 * - RTF: Rich Text Format for legacy systems
 * - MD: Markdown format preserving original formatting
 * - PPT: PowerPoint presentation with images and formatting
 */

import { jsPDF } from 'jspdf';
import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } from 'docx';
import { saveAs } from 'file-saver';

export type ExportFormat = 'pdf' | 'txt' | 'docx' | 'rtf' | 'md' | 'ppt';

/**
 * Convert LaTeX mathematical expressions to Unicode/plain text equivalents
 * Handles inline ($...$) and display ($$...$$) math
 */
function convertLatexToUnicode(text: string): string {
  // LaTeX symbol to Unicode mapping
  const latexSymbols: Record<string, string> = {
    // Greek letters (lowercase)
    '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ', '\\epsilon': 'ε',
    '\\varepsilon': 'ε', '\\zeta': 'ζ', '\\eta': 'η', '\\theta': 'θ', '\\vartheta': 'ϑ',
    '\\iota': 'ι', '\\kappa': 'κ', '\\lambda': 'λ', '\\mu': 'μ', '\\nu': 'ν',
    '\\xi': 'ξ', '\\pi': 'π', '\\varpi': 'ϖ', '\\rho': 'ρ', '\\varrho': 'ϱ',
    '\\sigma': 'σ', '\\varsigma': 'ς', '\\tau': 'τ', '\\upsilon': 'υ', '\\phi': 'φ',
    '\\varphi': 'φ', '\\chi': 'χ', '\\psi': 'ψ', '\\omega': 'ω',
    
    // Greek letters (uppercase)
    '\\Gamma': 'Γ', '\\Delta': 'Δ', '\\Theta': 'Θ', '\\Lambda': 'Λ', '\\Xi': 'Ξ',
    '\\Pi': 'Π', '\\Sigma': 'Σ', '\\Upsilon': 'Υ', '\\Phi': 'Φ', '\\Psi': 'Ψ', '\\Omega': 'Ω',
    
    // Operators and relations
    '\\times': '×', '\\div': '÷', '\\pm': '±', '\\mp': '∓',
    '\\leq': '≤', '\\geq': '≥', '\\neq': '≠', '\\approx': '≈', '\\equiv': '≡',
    '\\sim': '~', '\\simeq': '≃', '\\cong': '≅', '\\propto': '∝',
    '\\ll': '≪', '\\gg': '≫', '\\subset': '⊂', '\\supset': '⊃',
    '\\subseteq': '⊆', '\\supseteq': '⊇', '\\in': '∈', '\\notin': '∉',
    '\\cup': '∪', '\\cap': '∩', '\\emptyset': '∅',
    
    // Arrows
    '\\rightarrow': '→', '\\leftarrow': '←', '\\leftrightarrow': '↔',
    '\\Rightarrow': '⇒', '\\Leftarrow': '⇐', '\\Leftrightarrow': '⇔',
    '\\uparrow': '↑', '\\downarrow': '↓', '\\updownarrow': '↕',
    
    // Calculus and analysis
    '\\infty': '∞', '\\partial': '∂', '\\nabla': '∇', '\\int': '∫',
    '\\sum': 'Σ', '\\prod': 'Π', '\\sqrt': '√',
    
    // Logic
    '\\forall': '∀', '\\exists': '∃', '\\neg': '¬', '\\land': '∧', '\\lor': '∨',
    '\\wedge': '∧', '\\vee': '∨',
    
    // Brackets
    '\\langle': '⟨', '\\rangle': '⟩', '\\lfloor': '⌊', '\\rfloor': '⌋',
    '\\lceil': '⌈', '\\rceil': '⌉',
    
    // Miscellaneous
    '\\hbar': 'ℏ', '\\ell': 'ℓ', '\\Re': 'ℜ', '\\Im': 'ℑ',
    '\\aleph': 'ℵ', '\\wp': '℘', '\\angle': '∠', '\\triangle': '△',
    '\\cdot': '·', '\\circ': '∘', '\\bullet': '•', '\\star': '⋆',
    '\\dagger': '†', '\\ddagger': '‡', '\\degree': '°',
  };

  // Process LaTeX expressions
  let result = text;

  // Function to convert a single LaTeX expression
  const convertExpression = (latex: string): string => {
    let converted = latex;
    
    // Replace common LaTeX commands with Unicode
    Object.entries(latexSymbols).forEach(([latexCmd, unicode]) => {
      converted = converted.replace(new RegExp(latexCmd.replace(/\\/g, '\\\\'), 'g'), unicode);
    });
    
    // Handle hat/bar accents: \hat{A} -> Â, \bar{x} -> x̄
    converted = converted.replace(/\\hat\{([a-zA-Z])\}/g, (_, letter) => {
      const hatMap: Record<string, string> = {
        'A': 'Â', 'a': 'â', 'E': 'Ê', 'e': 'ê', 'I': 'Î', 'i': 'î',
        'O': 'Ô', 'o': 'ô', 'U': 'Û', 'u': 'û', 'H': 'Ĥ', 'h': 'ĥ',
        'p': 'p̂', 'x': 'x̂', 'y': 'ŷ', 'w': 'ŵ', 's': 'ŝ'
      };
      return hatMap[letter] || `${letter}^`;
    });
    
    converted = converted.replace(/\\bar\{([a-zA-Z])\}/g, '$1̄');
    converted = converted.replace(/\\tilde\{([a-zA-Z])\}/g, (_, letter) => {
      const tildeMap: Record<string, string> = {
        'A': 'Ã', 'a': 'ã', 'N': 'Ñ', 'n': 'ñ', 'O': 'Õ', 'o': 'õ'
      };
      return tildeMap[letter] || `${letter}~`;
    });
    
    // Handle vectors: \vec{v} -> v⃗
    converted = converted.replace(/\\vec\{([a-zA-Z])\}/g, '$1⃗');
    
    // Handle fractions: \frac{a}{b} -> (a/b)
    converted = converted.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1/$2)');
    
    // Handle superscripts and subscripts: ^{2} -> ², _{n} -> ₙ
    const superscriptMap: Record<string, string> = {
      '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵',
      '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻',
      '=': '⁼', '(': '⁽', ')': '⁾', 'n': 'ⁿ', 'i': 'ⁱ'
    };
    const subscriptMap: Record<string, string> = {
      '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅',
      '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋',
      '=': '₌', '(': '₍', ')': '₎', 'a': 'ₐ', 'e': 'ₑ', 'o': 'ₒ',
      'x': 'ₓ', 'h': 'ₕ', 'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ',
      'p': 'ₚ', 's': 'ₛ', 't': 'ₜ'
    };
    
    // Simple superscripts/subscripts (single character or number)
    converted = converted.replace(/\^(\d)/g, (_, num) => superscriptMap[num] || `^${num}`);
    converted = converted.replace(/_(\d)/g, (_, num) => subscriptMap[num] || `_${num}`);
    converted = converted.replace(/\^{([^}]+)}/g, (_, content) => {
      return content.split('').map((c: string) => superscriptMap[c] || c).join('') || `^(${content})`;
    });
    converted = converted.replace(/_{([^}]+)}/g, (_, content) => {
      return content.split('').map((c: string) => subscriptMap[c] || c).join('') || `_(${content})`;
    });
    
    // Handle sqrt: \sqrt{x} -> √x
    converted = converted.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
    
    // Remove remaining backslashes and curly braces for other commands
    converted = converted.replace(/\\text\{([^}]+)\}/g, '$1');
    converted = converted.replace(/\\mathrm\{([^}]+)\}/g, '$1');
    converted = converted.replace(/\\mathbf\{([^}]+)\}/g, '$1');
    converted = converted.replace(/\\[a-zA-Z]+/g, ''); // Remove unknown commands
    converted = converted.replace(/[{}]/g, ''); // Remove remaining braces
    
    // Clean up extra spaces
    converted = converted.replace(/\s+/g, ' ').trim();
    
    return converted;
  };

  // Replace display math $$...$$ (must come before inline math)
  result = result.replace(/\$\$([^$]+)\$\$/g, (_, latex) => {
    return `\n${convertExpression(latex)}\n`;
  });

  // Replace inline math $...$
  result = result.replace(/\$([^$]+)\$/g, (_, latex) => {
    return convertExpression(latex);
  });

  return result;
}

/**
 * Fetch image as base64
 */
async function fetchImageAsBase64(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    
    // Validate response status
    if (!response.ok) {
      console.warn(`Failed to fetch image from ${url}: HTTP ${response.status}`);
      return null;
    }
    
    // Check if content type is an image
    const contentType = response.headers.get('content-type');
    if (contentType && !contentType.startsWith('image/')) {
      console.warn(`URL ${url} returned non-image content-type: ${contentType}`);
      return null;
    }
    
    const blob = await response.blob();
    
    // Validate blob size (reject if > 10MB)
    if (blob.size > 10 * 1024 * 1024) {
      console.warn(`Image from ${url} is too large: ${blob.size} bytes`);
      return null;
    }
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.warn(`Failed to fetch image from ${url}:`, error);
    return null;
  }
}

interface CourseModule {
  title: string;
  lessons: Array<{
    title: string;
    content: string;
    objectives?: string[];
    keyTakeaways?: string[];
    images?: Array<{
      url: string;
      title: string;
    }>;
    quiz?: Array<{
      question: string;
      options: string[];
      correctAnswer: number;
    }>;
  }>;
  duration: string;
  moduleNumber: number;
}

interface CourseMetadata {
  level: string;
  title: string;
  duration: string;
  description: string;
  imagesCount: number;
  lessonsCount: number;
  modulesCount: number;
}

interface CourseExportData {
  title: string;
  query?: string;
  processor?: string;
  answer: string; // Full markdown content
  courseMetadata?: CourseMetadata;
  courseStructure?: {
    title: string;
    modules: CourseModule[];
    overview: {
      level: string;
      duration: string;
      prerequisites: string[];
    };
  };
  timestamp?: string;
}

/**
 * Strip markdown formatting for plain text exports
 */
function stripMarkdown(text: string): string {
  // Convert LaTeX to Unicode first
  const withUnicodeMath = convertLatexToUnicode(text);
  
  return withUnicodeMath
    .replace(/#{1,6}\s+/g, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^>\s+/gm, '')
    .replace(/^[\*\-\+]\s+/gm, '• ')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Strip emoji and non-Latin unicode characters that jsPDF cannot render with built-in fonts.
 * This prevents garbled characters (e.g. Ø=ÙÚ) appearing in the PDF.
 */
function stripUnsupportedChars(text: string): string {
  return text
    .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
    .replace(/[\u{2600}-\u{27BF}]/gu, '')
    .replace(/[\u{2B50}\u{2B55}\u{231A}\u{231B}]/gu, '')
    .replace(/[\u{23E9}-\u{23FA}]/gu, '')
    .replace(/[\u{FE00}-\u{FEFF}]/gu, '')
    .replace(/[\u{200B}-\u{200F}\u{200D}\u{2028}-\u{202F}]/gu, '')
    .replace(/[\u{E0000}-\u{E007F}]/gu, '')
    .replace(/[\u{2300}-\u{23FF}]/gu, '')
    .replace(/[\u{2B00}-\u{2BFF}]/gu, '')
    .replace(/[\u{3000}-\u{303F}]/gu, '')
    .replace(/[\u{FE30}-\u{FE4F}]/gu, '')
    .replace(/[^\x00-\x7F\u00A0-\u00FF\u0100-\u024F\u0370-\u03FF\u0400-\u04FF]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Clean a line of text: strip unsupported chars & remove ALL markdown syntax
 */
function cleanLine(text: string): string {
  // Convert LaTeX to Unicode first
  let cleaned = convertLatexToUnicode(text);
  cleaned = stripUnsupportedChars(cleaned);
  
  // Remove literal \n, \r, \t characters that appear as text
  cleaned = cleaned.replace(/\\n/g, ' ');
  cleaned = cleaned.replace(/\\r/g, ' ');
  cleaned = cleaned.replace(/\\t/g, ' ');
  
  // Remove markdown heading markers
  cleaned = cleaned.replace(/^#{1,6}\s+/gm, '');
  cleaned = cleaned.replace(/#{1,6}\s+/g, '');
  
  // Remove markdown bold markers
  cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1');
  cleaned = cleaned.replace(/__(.+?)__/g, '$1');
  
  // Remove markdown italic markers
  cleaned = cleaned.replace(/\*(.+?)\*/g, '$1');
  cleaned = cleaned.replace(/_(.+?)_/g, '$1');
  
  // Remove markdown links [text](url)
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  
  // Remove inline code backticks
  cleaned = cleaned.replace(/`([^`]+)`/g, '$1');
  
  // Remove blockquote markers
  cleaned = cleaned.replace(/^>\s*/gm, '');
  
  // Clean up excessive whitespace
  cleaned = cleaned.replace(/\s{2,}/g, ' ');
  
  return cleaned.trim();
}

/**
 * Convert markdown to plain text paragraphs for DOCX with image support
 */
async function parseMarkdownToParagraphsWithImages(text: string, images?: Array<{url: string; title: string}>): Promise<Paragraph[]> {
  // Convert LaTeX to Unicode first
  const textWithUnicodeMath = convertLatexToUnicode(text);
  
  const paragraphs: Paragraph[] = [];
  const lines = textWithUnicodeMath.split('\n');
  
  // Track if we should insert images
  let imageIndex = 0;
  
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    
    if (!line) {
      i++;
      continue;
    }
    
    // Check if line contains image markdown syntax
    const imageMatch = line.match(/!\[([^\]]*)\]\(([^)]+)\)/);
    if (imageMatch && images && imageIndex < images.length) {
      // Add image description (actual embedding may require more complex setup)
      // For now, we'll add a placeholder with image info
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `📷 ${images[imageIndex].title}`,
              bold: true,
            }),
          ],
          spacing: { before: 200, after: 100 },
        })
      );
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Source: ${images[imageIndex].url}`,
              italics: true,
              size: 18,
            }),
          ],
          spacing: { after: 200 },
        })
      );
      imageIndex++;
      i++;
      continue;
    }
    
    if (line.startsWith('# ')) {
      paragraphs.push(
        new Paragraph({
          text: line.substring(2),
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 240, after: 120 },
        })
      );
    } else if (line.startsWith('## ')) {
      paragraphs.push(
        new Paragraph({
          text: line.substring(3),
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        })
      );
    } else if (line.startsWith('### ')) {
      paragraphs.push(
        new Paragraph({
          text: line.substring(4),
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 160, after: 80 },
        })
      );
    } else if (line.includes('**') || line.includes('__')) {
      const runs: TextRun[] = [];
      const parts = line.split(/(\*\*|__)(.*?)\1/g);
      
      for (let j = 0; j < parts.length; j++) {
        if (parts[j] && parts[j] !== '**' && parts[j] !== '__') {
          const isBold = j > 0 && (parts[j - 1] === '**' || parts[j - 1] === '__');
          runs.push(
            new TextRun({
              text: parts[j],
              bold: isBold,
            })
          );
        }
      }
      
      paragraphs.push(
        new Paragraph({
          children: runs.length > 0 ? runs : [new TextRun(line)],
          spacing: { after: 100 },
        })
      );
    } else if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('+ ')) {
      paragraphs.push(
        new Paragraph({
          text: line.substring(2),
          bullet: {
            level: 0,
          },
          spacing: { after: 50 },
        })
      );
    } else {
      paragraphs.push(
        new Paragraph({
          text: line,
          spacing: { after: 100 },
        })
      );
    }
    
    i++;
  }
  
  return paragraphs;
}

/**
 * Export course data to PDF format with professional formatting
 */
export async function exportToPDF(data: CourseExportData): Promise<void> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - 2 * margin;

  let yPosition = margin;
  let pageNumber = 1;

  // ── Color palette ──
  const colors = {
    primary: [31, 41, 55] as const,       // dark blue-gray
    secondary: [75, 85, 99] as const,      // medium gray
    accent: [37, 99, 235] as const,        // blue accent
    text: [17, 24, 39] as const,           // near-black body text
    muted: [107, 114, 128] as const,       // muted gray for captions
    lightGray: [156, 163, 175] as const,   // light gray for URLs
    divider: [209, 213, 219] as const,     // divider lines
    bullet: [59, 130, 246] as const,       // blue for bullets
    bgSubtle: [243, 244, 246] as const,    // subtle background fill
  };

  // ── Prefetch all images in parallel for performance ──
  const allImages: Array<{ url: string; title: string }> = [];
  if (data.courseStructure?.modules) {
    for (const mod of data.courseStructure.modules) {
      for (const lesson of mod.lessons) {
        if (lesson.images) allImages.push(...lesson.images);
      }
    }
  }

  // Fetch all images in parallel (significantly faster than sequential)
  const imageDataMap = new Map<string, string | null>();
  await Promise.all(
    allImages.map(async (img) => {
      const data = await fetchImageAsBase64(img.url);
      if (data) {
        imageDataMap.set(img.url, data);
      } else {
        console.warn(`Could not load image for PDF: ${img.title} (${img.url})`);
        imageDataMap.set(img.url, null);
      }
    })
  );

  // ── Helpers ──
  function setColor(c: readonly [number, number, number]) {
    doc.setTextColor(c[0], c[1], c[2]);
  }

  function addPageFooter() {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    setColor(colors.lightGray);
    doc.text(`Page ${pageNumber}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  }

  function checkPageBreak(needed: number) {
    if (yPosition + needed > pageHeight - 25) {
      addPageFooter();
      doc.addPage();
      pageNumber++;
      yPosition = margin;
    }
  }

  // ── Image fallback helper ──
  function renderImageFallback(img: { url: string; title: string }) {
    checkPageBreak(14);
    doc.setFillColor(colors.bgSubtle[0], colors.bgSubtle[1], colors.bgSubtle[2]);
    doc.roundedRect(margin, yPosition - 4, maxWidth, 10, 1, 1, 'F');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bolditalic');
    setColor(colors.accent);
    const title = cleanLine(img.title);
    doc.text(`[Image]  ${title}`, margin + 4, yPosition + 2);
    yPosition += 12;
  }

  // ── Title bar ──
  doc.setFillColor(colors.accent[0], colors.accent[1], colors.accent[2]);
  doc.rect(margin, yPosition - 3, 4, 16, 'F');

  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  setColor(colors.primary);
  const titleText = cleanLine(data.title);
  const titleLines = doc.splitTextToSize(titleText, maxWidth - 10);
  doc.text(titleLines, margin + 10, yPosition + 8);
  yPosition += titleLines.length * 10 + 12;

  // ── Metadata ──
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  setColor(colors.muted);

  if (data.processor) {
    doc.text(`Processor: ${data.processor}`, margin, yPosition);
    yPosition += 5;
  }
  if (data.courseMetadata) {
    doc.text(`Level: ${data.courseMetadata.level}`, margin, yPosition);
    yPosition += 5;
    doc.text(`Duration: ${data.courseMetadata.duration}`, margin, yPosition);
    yPosition += 5;
  }
  if (data.timestamp) {
    doc.text(`Date: ${new Date(data.timestamp).toLocaleString()}`, margin, yPosition);
    yPosition += 5;
  }
  yPosition += 4;

  // ── Divider ──
  doc.setDrawColor(colors.divider[0], colors.divider[1], colors.divider[2]);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 10;

  // ── Query section ──
  if (data.query) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    setColor(colors.primary);
    doc.text('Query:', margin, yPosition);
    yPosition += 7;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    setColor(colors.text);
    const qClean = cleanLine(data.query);
    const queryLines = doc.splitTextToSize(qClean, maxWidth);
    doc.text(queryLines, margin, yPosition);
    yPosition += queryLines.length * 5 + 8;
  }

  // ── "Course Content" label ──
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  setColor(colors.primary);
  doc.text('Course Content:', margin, yPosition);
  yPosition += 8;

  // ── Process markdown content line-by-line ──
  const lines = data.answer.split('\n');
  let imageIndex = 0;
  let inCodeBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // ── Code fences ──
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) {
      checkPageBreak(7);
      doc.setFontSize(8);
      doc.setFont('courier', 'normal');
      setColor(colors.secondary);
      const codeText = stripUnsupportedChars(trimmed);
      const codeLines = doc.splitTextToSize(codeText, maxWidth - 8);
      // subtle background
      doc.setFillColor(colors.bgSubtle[0], colors.bgSubtle[1], colors.bgSubtle[2]);
      doc.rect(margin, yPosition - 3, maxWidth, codeLines.length * 4 + 3, 'F');
      doc.text(codeLines, margin + 4, yPosition);
      yPosition += codeLines.length * 4 + 4;
      continue;
    }

    // ── Empty line → small spacing ──
    if (!trimmed) {
      yPosition += 2;
      continue;
    }

    // ── Horizontal rule ──
    if (/^-{3,}$/.test(trimmed) || /^\*{3,}$/.test(trimmed) || /^_{3,}$/.test(trimmed)) {
      checkPageBreak(10);
      yPosition += 3;
      doc.setDrawColor(colors.divider[0], colors.divider[1], colors.divider[2]);
      doc.setLineWidth(0.3);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 7;
      continue;
    }

    // ── Image markdown ![alt](url) ──
    const imgMd = trimmed.match(/!\[([^\]]*)\]\(([^)]+)\)/);
    if (imgMd && imageIndex < allImages.length) {
      const img = allImages[imageIndex];
      const imageData = imageDataMap.get(img.url);
      
      if (imageData) {
        checkPageBreak(75);
        try {
          const imgW = maxWidth * 0.7;
          const imgH = 55;
          const imgX = margin + (maxWidth - imgW) / 2;
          
          // Detect image format from base64 header
          let format = 'JPEG';
          if (imageData.startsWith('data:image/png')) format = 'PNG';
          else if (imageData.startsWith('data:image/webp')) format = 'WEBP';
          else if (imageData.startsWith('data:image/gif')) format = 'GIF';
          
          doc.addImage(imageData, format, imgX, yPosition, imgW, imgH);
          yPosition += imgH + 3;
          // caption
          doc.setFontSize(8);
          doc.setFont('helvetica', 'italic');
          setColor(colors.muted);
          const cap = doc.splitTextToSize(cleanLine(img.title), maxWidth);
          doc.text(cap, pageWidth / 2, yPosition, { align: 'center' });
          yPosition += cap.length * 4 + 8;
        } catch (err) {
          console.warn('Failed to add image to PDF:', err);
          renderImageFallback(img);
        }
      } else {
        renderImageFallback(img);
      }
      
      imageIndex++;
      
      // Skip the next line if it's "Image source:" to avoid duplication
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim();
        if (/^Image source:/i.test(nextLine)) {
          i++; // Skip the next line
        }
      }
      
      continue;
    }

    // ── "Image: <title>" reference lines ──
    if (/^Image:\s/i.test(trimmed) && !/^Image source:/i.test(trimmed)) {
      checkPageBreak(10);
      const imgTitle = cleanLine(trimmed.replace(/^Image:\s*/i, ''));
      // icon box
      doc.setFillColor(colors.bgSubtle[0], colors.bgSubtle[1], colors.bgSubtle[2]);
      doc.roundedRect(margin, yPosition - 4, maxWidth, 10, 1, 1, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bolditalic');
      setColor(colors.accent);
      doc.text(`[Image]  ${imgTitle}`, margin + 4, yPosition + 2);
      yPosition += 12;
      continue;
    }

    // ── "Image source: <url>" lines ──
    if (/^Image source:/i.test(trimmed)) {
      checkPageBreak(8);
      const srcUrl = stripUnsupportedChars(trimmed.replace(/^Image source:\s*/i, ''));
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      setColor(colors.lightGray);
      const srcLines = doc.splitTextToSize(`Source: ${srcUrl}`, maxWidth);
      doc.text(srcLines, margin + 4, yPosition);
      yPosition += srcLines.length * 3.5 + 5;
      continue;
    }

    // ── H1 heading: # ──
    if (/^#\s+/.test(trimmed) && !/^##/.test(trimmed)) {
      checkPageBreak(18);
      yPosition += 5;
      const h1Text = cleanLine(trimmed.replace(/^#\s+/, ''));
      // Limit heading to 150 chars; if longer, treat as paragraph
      if (h1Text.length > 150) {
        // Render as normal paragraph instead
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        setColor(colors.text);
        const pLines = doc.splitTextToSize(h1Text, maxWidth);
        for (const pl of pLines) {
          checkPageBreak(6);
          doc.text(pl, margin, yPosition);
          yPosition += 5;
        }
        yPosition += 1;
        continue;
      }
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      setColor(colors.primary);
      const h1Lines = doc.splitTextToSize(h1Text, maxWidth);
      doc.text(h1Lines, margin, yPosition);
      yPosition += h1Lines.length * 8 + 3;
      // accent underline
      doc.setDrawColor(colors.accent[0], colors.accent[1], colors.accent[2]);
      doc.setLineWidth(0.8);
      doc.line(margin, yPosition, margin + Math.min(50, doc.getTextWidth(h1Text)), yPosition);
      yPosition += 6;
      continue;
    }

    // ── H2 heading: ## ──
    if (/^##\s+/.test(trimmed) && !/^###/.test(trimmed)) {
      checkPageBreak(16);
      yPosition += 5;
      const h2Text = cleanLine(trimmed.replace(/^##\s+/, ''));
      // Limit heading to 120 chars; if longer, treat as paragraph
      if (h2Text.length > 120) {
        // Render as normal paragraph instead
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        setColor(colors.text);
        const pLines = doc.splitTextToSize(h2Text, maxWidth);
        for (const pl of pLines) {
          checkPageBreak(6);
          doc.text(pl, margin, yPosition);
          yPosition += 5;
        }
        yPosition += 1;
        continue;
      }
      // left accent bar
      doc.setFillColor(colors.accent[0], colors.accent[1], colors.accent[2]);
      doc.rect(margin, yPosition - 5, 3, 10, 'F');
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      setColor(colors.primary);
      const h2Lines = doc.splitTextToSize(h2Text, maxWidth - 8);
      doc.text(h2Lines, margin + 7, yPosition);
      yPosition += h2Lines.length * 7 + 5;
      continue;
    }

    // ── H3 heading: ### ──
    if (/^###\s+/.test(trimmed) && !/^####/.test(trimmed)) {
      checkPageBreak(14);
      yPosition += 3;
      const h3Text = cleanLine(trimmed.replace(/^###\s+/, ''));
      // Limit heading to 100 chars
      if (h3Text.length > 100) {
        // Render as normal paragraph instead
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        setColor(colors.text);
        const pLines = doc.splitTextToSize(h3Text, maxWidth);
        for (const pl of pLines) {
          checkPageBreak(6);
          doc.text(pl, margin, yPosition);
          yPosition += 5;
        }
        yPosition += 1;
        continue;
      }
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      setColor(colors.secondary);
      const h3Lines = doc.splitTextToSize(h3Text, maxWidth);
      doc.text(h3Lines, margin, yPosition);
      yPosition += h3Lines.length * 6 + 4;
      continue;
    }

    // ── H4+ heading: #### ──
    if (/^#{4,}\s+/.test(trimmed)) {
      checkPageBreak(12);
      yPosition += 2;
      const h4Text = cleanLine(trimmed.replace(/^#{4,}\s+/, ''));
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      setColor(colors.secondary);
      const h4Lines = doc.splitTextToSize(h4Text, maxWidth);
      doc.text(h4Lines, margin, yPosition);
      yPosition += h4Lines.length * 5.5 + 3;
      continue;
    }

    // ── Bullet list: - / * / + ──
    if (/^[-*+]\s/.test(trimmed)) {
      checkPageBreak(8);
      const bulletText = cleanLine(trimmed.replace(/^[-*+]\s+/, ''));
      // Remove leftover bold markers for clean display
      const displayText = bulletText.replace(/(\*\*|__)(.*?)\1/g, '$2');
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      setColor(colors.text);
      // bullet dot
      doc.setFillColor(colors.bullet[0], colors.bullet[1], colors.bullet[2]);
      doc.circle(margin + 3, yPosition - 1.2, 1, 'F');
      const bLines = doc.splitTextToSize(displayText, maxWidth - 12);
      doc.text(bLines, margin + 8, yPosition);
      yPosition += bLines.length * 5 + 2;
      continue;
    }

    // ── Numbered list: 1. item ──
    const numMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
    if (numMatch) {
      checkPageBreak(8);
      const num = numMatch[1];
      const itemText = cleanLine(numMatch[2]).replace(/(\*\*|__)(.*?)\1/g, '$2');
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      setColor(colors.accent);
      doc.text(`${num}.`, margin + 1, yPosition);
      doc.setFont('helvetica', 'normal');
      setColor(colors.text);
      const nLines = doc.splitTextToSize(itemText, maxWidth - 12);
      doc.text(nLines, margin + 8, yPosition);
      yPosition += nLines.length * 5 + 2;
      continue;
    }

    // ── Block quote: > text ──
    if (trimmed.startsWith('>')) {
      checkPageBreak(10);
      const quoteText = cleanLine(trimmed.replace(/^>\s*/, ''));
      // left bar
      doc.setDrawColor(colors.divider[0], colors.divider[1], colors.divider[2]);
      doc.setLineWidth(1.5);
      doc.line(margin + 2, yPosition - 3, margin + 2, yPosition + 5);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      setColor(colors.secondary);
      const qLines = doc.splitTextToSize(quoteText, maxWidth - 12);
      doc.text(qLines, margin + 8, yPosition);
      yPosition += qLines.length * 5 + 4;
      continue;
    }

    // ── Regular paragraph (handles inline bold) ──
    const cleaned = cleanLine(trimmed);
    if (!cleaned) {
      yPosition += 2;
      continue;
    }

    checkPageBreak(8);

    // Detect fully-bold lines like **Key Takeaways:** (before cleaning)
    const fullBold = trimmed.match(/^\*\*(.+?)\*\*$/) || trimmed.match(/^__(.+?)__$/);
    if (fullBold) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      setColor(colors.primary);
      const cleanedBold = cleanLine(fullBold[1]);
      const fbLines = doc.splitTextToSize(cleanedBold, maxWidth);
      doc.text(fbLines, margin, yPosition);
      yPosition += fbLines.length * 5 + 3;
      continue;
    }

    // Detect "Label: rest" bold pattern like **Prerequisites:** some text (before cleaning)
    const labelBold = trimmed.match(/^\*\*(.+?)\*\*\s*(.*)/);
    if (labelBold) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      setColor(colors.primary);
      const labelText = cleanLine(labelBold[1]);
      const labelW = doc.getTextWidth(labelText + ' ');
      doc.text(labelText, margin, yPosition);
      if (labelBold[2]) {
        doc.setFont('helvetica', 'normal');
        setColor(colors.text);
        const remaining = cleanLine(labelBold[2]);
        const availWidth = maxWidth - labelW;
        if (doc.getTextWidth(remaining) <= availWidth) {
          doc.text(remaining, margin + labelW, yPosition);
          yPosition += 5;
        } else {
          // Wrap the combined text
          yPosition += 5;
          const wLines = doc.splitTextToSize(remaining, maxWidth);
          doc.text(wLines, margin, yPosition);
          yPosition += wLines.length * 5;
        }
      } else {
        yPosition += 5;
      }
      yPosition += 2;
      continue;
    }

    // Plain paragraph – already cleaned by cleanLine
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    setColor(colors.text);
    const pLines = doc.splitTextToSize(cleaned, maxWidth);
    for (const pl of pLines) {
      checkPageBreak(6);
      doc.text(pl, margin, yPosition);
      yPosition += 5;
    }
    yPosition += 1;
  }

  // ── Footer on last page ──
  addPageFooter();

  // ── Save ──
  const fileName = `${data.title.substring(0, 50).replace(/[^a-z0-9]/gi, '_')}_course.pdf`;
  doc.save(fileName);
}

/**
 * Export course data to DOCX format
 */
export async function exportToDOCX(data: CourseExportData): Promise<void> {
  const sections: Paragraph[] = [];
  
  // Title
  sections.push(
    new Paragraph({
      text: data.title,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    })
  );
  
  // Metadata
  const metadataText: string[] = [];
  if (data.processor) {
    metadataText.push(`Processor: ${data.processor}`);
  }
  if (data.courseMetadata) {
    metadataText.push(`Level: ${data.courseMetadata.level}`);
    metadataText.push(`Duration: ${data.courseMetadata.duration}`);
  }
  if (data.timestamp) {
    metadataText.push(`Date: ${new Date(data.timestamp).toLocaleString()}`);
  }
  
  if (metadataText.length > 0) {
    sections.push(
      new Paragraph({
        text: metadataText.join(' | '),
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      })
    );
  }
  
  // Query
  if (data.query) {
    sections.push(
      new Paragraph({
        text: 'Query',
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 200, after: 100 },
      })
    );
    sections.push(
      new Paragraph({
        text: data.query,
        spacing: { after: 200 },
      })
    );
  }
  
  // Course Content
  sections.push(
    new Paragraph({
      text: 'Course Content',
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 200, after: 100 },
    })
  );
  
  // Extract all images from course structure
  const allImages: Array<{url: string; title: string}> = [];
  if (data.courseStructure?.modules) {
    data.courseStructure.modules.forEach(module => {
      module.lessons.forEach(lesson => {
        if (lesson.images) {
          allImages.push(...lesson.images);
        }
      });
    });
  }
  
  const responseParagraphs = await parseMarkdownToParagraphsWithImages(data.answer, allImages);
  sections.push(...responseParagraphs);
  
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sections,
      },
    ],
  });
  
  const blob = await Packer.toBlob(doc);
  const fileName = `${data.title.substring(0, 50).replace(/[^a-z0-9]/gi, '_')}_course.docx`;
  saveAs(blob, fileName);
}

/**
 * Export course data to TXT format
 */
export async function exportToTXT(data: CourseExportData): Promise<void> {
  let content = '';
  
  // Title
  content += data.title.toUpperCase() + '\n';
  content += '='.repeat(data.title.length) + '\n\n';
  
  // Metadata
  if (data.processor) {
    content += `Processor: ${data.processor}\n`;
  }
  if (data.courseMetadata) {
    content += `Level: ${data.courseMetadata.level}\n`;
    content += `Duration: ${data.courseMetadata.duration}\n`;
  }
  if (data.timestamp) {
    content += `Date: ${new Date(data.timestamp).toLocaleString()}\n`;
  }
  content += '\n';
  
  // Query
  if (data.query) {
    content += 'QUERY\n';
    content += '-----\n';
    content += data.query + '\n\n';
  }
  
  // Course Content
  content += 'COURSE CONTENT\n';
  content += '--------------\n\n';
  content += stripMarkdown(data.answer) + '\n\n';
  
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const fileName = `${data.title.substring(0, 50).replace(/[^a-z0-9]/gi, '_')}_course.txt`;
  saveAs(blob, fileName);
}

/**
 * Export course data to RTF format
 */
export async function exportToRTF(data: CourseExportData): Promise<void> {
  let rtf = '{\\rtf1\\ansi\\deff0\n';
  
  // Font table
  rtf += '{\\fonttbl{\\f0\\fswiss\\fcharset0 Helvetica;}}\n';
  
  // Title
  rtf += '{\\fs32\\b ' + escapeRTF(data.title) + '\\par}\n';
  rtf += '\\par\n';
  
  // Metadata
  if (data.processor || data.courseMetadata || data.timestamp) {
    rtf += '{\\fs20 ';
    if (data.processor) {
      rtf += 'Processor: ' + escapeRTF(data.processor) + ' ';
    }
    if (data.courseMetadata) {
      rtf += 'Level: ' + escapeRTF(data.courseMetadata.level) + ' ';
      rtf += 'Duration: ' + escapeRTF(data.courseMetadata.duration) + ' ';
    }
    if (data.timestamp) {
      rtf += 'Date: ' + escapeRTF(new Date(data.timestamp).toLocaleString());
    }
    rtf += '\\par}\n\\par\n';
  }
  
  // Query
  if (data.query) {
    rtf += '{\\fs24\\b QUERY\\par}\n';
    rtf += '{\\fs20 ' + escapeRTF(data.query) + '\\par}\n\\par\n';
  }
  
  // Course Content
  rtf += '{\\fs24\\b COURSE CONTENT\\par}\n';
  rtf += '{\\fs20 ' + escapeRTF(stripMarkdown(data.answer)) + '\\par}\n\\par\n';
  
  rtf += '}';
  
  const blob = new Blob([rtf], { type: 'application/rtf' });
  const fileName = `${data.title.substring(0, 50).replace(/[^a-z0-9]/gi, '_')}_course.rtf`;
  saveAs(blob, fileName);
}

/**
 * Export course data to Markdown format
 */
export async function exportToMD(data: CourseExportData): Promise<void> {
  let content = '';
  
  // Title
  content += `# ${data.title}\n\n`;
  
  // Metadata
  if (data.processor || data.courseMetadata || data.timestamp) {
    content += '---\n';
    if (data.processor) {
      content += `**Processor:** ${data.processor}  \n`;
    }
    if (data.courseMetadata) {
      content += `**Level:** ${data.courseMetadata.level}  \n`;
      content += `**Duration:** ${data.courseMetadata.duration}  \n`;
    }
    if (data.timestamp) {
      content += `**Date:** ${new Date(data.timestamp).toLocaleString()}  \n`;
    }
    content += '---\n\n';
  }
  
  // Query
  if (data.query) {
    content += '## Query\n\n';
    content += data.query + '\n\n';
  }
  
  // Course Content
  content += '## Course Content\n\n';
  content += data.answer + '\n\n';
  
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const fileName = `${data.title.substring(0, 50).replace(/[^a-z0-9]/gi, '_')}_course.md`;
  saveAs(blob, fileName);
}

/**
 * Export course data to PPT format
 */
export async function exportToPPT(data: CourseExportData): Promise<void> {
  // Dynamically import pptxgenjs to avoid bundling Node.js modules
  const pptxgen = (await import('pptxgenjs')).default;
  const pres = new pptxgen();

  // Configure presentation properties
  pres.author = data.processor || 'Course Generator';
  pres.title = data.title;
  pres.subject = 'Course Material';

  // Title Slide
  const titleSlide = pres.addSlide();
  titleSlide.background = { color: '1F2937' };
  titleSlide.addText(data.title, {
    x: 0.5,
    y: 2.0,
    w: 9.0,
    h: 1.5,
    fontSize: 44,
    bold: true,
    color: 'FFFFFF',
    align: 'center',
  });

  // Add metadata on title slide
  if (data.processor || data.courseMetadata) {
    let metadataText = '';
    if (data.processor) metadataText += `Processor: ${data.processor}\n`;
    if (data.courseMetadata) {
      metadataText += `Level: ${data.courseMetadata.level}\n`;
      metadataText += `Duration: ${data.courseMetadata.duration}`;
    }
    titleSlide.addText(metadataText, {
      x: 0.5,
      y: 4.0,
      w: 9.0,
      h: 1.0,
      fontSize: 16,
      color: 'D1D5DB',
      align: 'center',
    });
  }

  // Add modules and lessons
  if (data.courseStructure?.modules && data.courseStructure.modules.length > 0) {
    for (const courseModule of data.courseStructure.modules) {
      // Module title slide
      const moduleSlide = pres.addSlide();
      moduleSlide.background = { color: '374151' };
      moduleSlide.addText(courseModule.title, {
        x: 0.5,
        y: 2.5,
        w: 9.0,
        h: 1.0,
        fontSize: 36,
        bold: true,
        color: 'FFFFFF',
        align: 'center',
      });

      // Add lessons
      if (courseModule.lessons && courseModule.lessons.length > 0) {
        for (const lesson of courseModule.lessons) {
          const lessonSlide = pres.addSlide();
          lessonSlide.background = { color: 'FFFFFF' };

          // Check if lesson has images to adjust layout
          const hasImages = lesson.images && lesson.images.length > 0;

          // Lesson title
          lessonSlide.addText(lesson.title, {
            x: 0.5,
            y: 0.5,
            w: 9.0,
            h: 0.8,
            fontSize: 28,
            bold: true,
            color: '1F2937',
          });

          // Lesson content - adjust width if images are present
          const content = stripMarkdown(lesson.content).substring(0, hasImages ? 600 : 800);
          lessonSlide.addText(content, {
            x: 0.5,
            y: 1.5,
            w: hasImages ? 5.0 : 9.0, // Reduced width when images present
            h: 3.5,
            fontSize: 14,
            color: '374151',
          });

          // Add images if available
          if (hasImages && lesson.images) {
            const image = lesson.images[0]; // Use first image
            try {
              const imageBase64 = await fetchImageAsBase64(image.url);
              if (imageBase64) {
                lessonSlide.addImage({
                  data: imageBase64,
                  x: 5.75, // Positioned to the right of text with gap
                  y: 1.5,
                  w: 4.0,
                  h: 3.5,
                });
              }
            } catch (error) {
              console.warn(`Failed to add image to PPT: ${error}`);
            }
          }
        }
      }
    }
  }

  // Generate and save the presentation
  const fileName = `${data.title.substring(0, 50).replace(/[^a-z0-9]/gi, '_')}_course.pptx`;
  await pres.writeFile({ fileName });
}

/**
 * Helper function to escape RTF special characters
 */
function escapeRTF(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/{/g, '\\{')
    .replace(/}/g, '\\}')
    .replace(/\n/g, '\\par\n');
}

/**
 * Main export function that routes to the appropriate format handler
 */
export async function exportCourseData(
  format: ExportFormat,
  data: CourseExportData
): Promise<void> {
  try {
    switch (format) {
      case 'pdf':
        await exportToPDF(data);
        break;
      case 'docx':
        await exportToDOCX(data);
        break;
      case 'txt':
        await exportToTXT(data);
        break;
      case 'rtf':
        await exportToRTF(data);
        break;
      case 'md':
        await exportToMD(data);
        break;
      case 'ppt':
        await exportToPPT(data);
        break;
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  } catch {
    throw new Error(`Failed to export as ${format.toUpperCase()}`);
  }
}
