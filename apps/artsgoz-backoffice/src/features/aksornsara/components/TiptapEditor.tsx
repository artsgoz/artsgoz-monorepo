import { useEditor, EditorContent, Mark, Extension, mergeAttributes } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough as StrikeIcon,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Heading1 as Heading1Icon,
  Heading2 as Heading2Icon,
  Heading3 as Heading3Icon,
  List as ListIcon,
  ListOrdered as ListOrderedIcon,
  IndentIncrease as IndentIcon,
  IndentDecrease as OutdentIcon,
  AlignLeft as AlignLeftIcon,
  AlignCenter as AlignCenterIcon,
  AlignRight as AlignRightIcon,
  AlignJustify as AlignJustifyIcon,
  Quote as QuoteIcon,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  Minus as MinusIcon,
  RemoveFormatting as ClearFormatIcon,
  ChevronDown,
  Maximize2,
  Minimize2,
  GripHorizontal,
  UploadCloud,
  X,
  Loader2,
} from 'lucide-react';
import { aksornsaraApi } from '../services/apiClient';
import {
  useEffect,
  useState,
  useRef,
  ChangeEvent,
  DragEvent,
  MouseEvent as ReactMouseEvent,
} from 'react';

// ── Custom TipTap Marks & Extensions (standard HTML output compatible with public frontend) ──

const SubscriptMark = Mark.create({
  name: 'subscript',
  excludes: 'superscript',
  parseHTML() {
    return [{ tag: 'sub' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['sub', mergeAttributes(HTMLAttributes), 0];
  },
});

const SuperscriptMark = Mark.create({
  name: 'superscript',
  excludes: 'subscript',
  parseHTML() {
    return [{ tag: 'sup' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['sup', mergeAttributes(HTMLAttributes), 0];
  },
});

const TextColorMark = Mark.create({
  name: 'textColor',
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (element) => element.style.color || null,
        renderHTML: (attributes) => {
          if (!attributes.color) return {};
          return { style: `color: ${attributes.color}` };
        },
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'span',
        getAttrs: (el) => {
          const element = el as HTMLElement;
          return element.style.color ? { color: element.style.color } : false;
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },
});

const HighlightMark = Mark.create({
  name: 'highlight',
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (element) => element.style.backgroundColor || null,
        renderHTML: (attributes) => {
          if (!attributes.color) return {};
          return {
            style: `background-color: ${attributes.color}; padding: 0.05em 0.2em; border-radius: 3px;`,
          };
        },
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'mark',
        getAttrs: (el) => {
          const element = el as HTMLElement;
          return { color: element.style.backgroundColor || '#FEF08A' };
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['mark', mergeAttributes(HTMLAttributes), 0];
  },
});

const FontSizeMark = Mark.create({
  name: 'fontSize',
  addAttributes() {
    return {
      size: {
        default: null,
        parseHTML: (element) => element.style.fontSize || null,
        renderHTML: (attributes) => {
          if (!attributes.size) return {};
          return { style: `font-size: ${attributes.size}` };
        },
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'span',
        getAttrs: (el) => {
          const element = el as HTMLElement;
          return element.style.fontSize ? { size: element.style.fontSize } : false;
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },
});

const BlockStyleExtension = Extension.create({
  name: 'blockStyle',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading', 'blockquote'],
        attributes: {
          textAlign: {
            default: null,
            parseHTML: (element) => element.style.textAlign || null,
            renderHTML: (attributes) => {
              if (!attributes.textAlign || attributes.textAlign === 'left') {
                return {};
              }
              return { style: `text-align: ${attributes.textAlign}` };
            },
          },
          indent: {
            default: 0,
            parseHTML: (element) => {
              const raw = element.style.paddingLeft;
              if (!raw) return 0;
              const rem = parseFloat(raw);
              return Number.isNaN(rem) ? 0 : Math.min(6, Math.max(0, Math.round(rem / 2)));
            },
            renderHTML: (attributes) => {
              const level = Number(attributes.indent) || 0;
              if (level <= 0) return {};
              return { style: `padding-left: ${level * 2}rem` };
            },
          },
        },
      },
    ];
  },
});

const TEXT_COLORS = [
  { label: 'สีดำปกติ', value: '#1A1C1C' },
  { label: 'เทาเข้ม', value: '#545455' },
  { label: 'เทาอ่อน', value: '#8B8B8C' },
  { label: 'ชมพูอักษร', value: '#DE5D8F' },
  { label: 'แดงเข้ม', value: '#D52048' },
  { label: 'ส้ม', value: '#D97706' },
  { label: 'เขียว', value: '#059669' },
  { label: 'น้ำเงิน', value: '#2563EB' },
  { label: 'ม่วง', value: '#7C3AED' },
];

const HIGHLIGHT_COLORS = [
  { label: 'เหลืองอ่อน', value: '#FEF08A' },
  { label: 'ชมพูอ่อน', value: '#FCEFF4' },
  { label: 'เขียวอ่อน', value: '#DCFCE7' },
  { label: 'ฟ้าอ่อน', value: '#DBEAFE' },
  { label: 'ม่วงอ่อน', value: '#F3E8FF' },
  { label: 'ส้มอ่อน', value: '#FFEDD5' },
];

const FONT_SIZES = [
  { label: 'เล็ก (14px)', value: '14px' },
  { label: 'ปกติ (17px)', value: '' },
  { label: 'กลาง (20px)', value: '20px' },
  { label: 'ใหญ่ (24px)', value: '24px' },
  { label: 'ใหญ่มาก (30px)', value: '30px' },
];

const MAX_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB (matches artsgoz-backend)

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  onUploadStateChange?: (uploading: boolean) => void;
  onUploadError?: (message: string) => void;
}

export function TiptapEditor({
  content,
  onChange,
  onUploadStateChange,
  onUploadError,
}: TiptapEditorProps) {
  // Image insertion modal state
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageTab, setImageTab] = useState<'upload' | 'url'>('upload');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [imageCaption, setImageCaption] = useState('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const activeUploadsRef = useRef(0);
  const onUploadStateChangeRef = useRef(onUploadStateChange);
  const onUploadErrorRef = useRef(onUploadError);
  onUploadStateChangeRef.current = onUploadStateChange;
  onUploadErrorRef.current = onUploadError;

  const uploadImageFile = async (file: File): Promise<string> => {
    if (!file.type.startsWith('image/')) {
      throw new Error('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error('ไฟล์รูปภาพใหญ่เกิน 15MB กรุณาย่อขนาดก่อนอัปโหลด');
    }

    activeUploadsRef.current += 1;
    setIsUploadingImage(true);
    onUploadStateChangeRef.current?.(true);
    try {
      const res = await aksornsaraApi.uploadMedia(file);
      return res.url;
    } finally {
      activeUploadsRef.current = Math.max(0, activeUploadsRef.current - 1);
      if (activeUploadsRef.current === 0) {
        setIsUploadingImage(false);
        onUploadStateChangeRef.current?.(false);
      }
    }
  };

  // Dropdown menus state
  const [openMenu, setOpenMenu] = useState<'color' | 'highlight' | 'fontSize' | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Resizable editor height state
  const [editorHeight, setEditorHeight] = useState<number>(520);
  const [isExpanded, setIsExpanded] = useState(false);
  const resizeStartYRef = useRef<number | null>(null);
  const resizeStartHeightRef = useRef<number>(520);

  // Close dropdown when clicking outside toolbar
  useEffect(() => {
    const handleOutside = (e: globalThis.MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      SubscriptMark,
      SuperscriptMark,
      TextColorMark,
      HighlightMark,
      FontSizeMark,
      BlockStyleExtension,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#DE5D8F] underline hover:text-[#CA5582] cursor-pointer',
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: {
          class: 'max-w-full rounded-[12px] my-6 shadow-sm object-contain mx-auto block',
        },
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class:
          'tiptap-content w-full h-full min-h-full p-6 outline-none font-serif text-[#1A1C1C] text-[17px] leading-[30px] focus:outline-none',
      },
      // Direct drag-and-drop of images into editor -> upload via backend media API
      handleDrop: (view, event, _slice, moved) => {
        if (!moved && event.dataTransfer?.files?.[0]) {
          const file = event.dataTransfer.files[0];
          if (file.type.startsWith('image/')) {
            event.preventDefault();
            const coords = view.posAtCoords({
              left: event.clientX,
              top: event.clientY,
            });
            void uploadImageFile(file)
              .then((src) => {
                const { schema } = view.state;
                const node = schema.nodes.image.create({
                  src,
                  alt: file.name || 'ภาพประกอบบทความ',
                });
                const pos = coords ? coords.pos : view.state.selection.from;
                const transaction = view.state.tr.insert(pos, node);
                view.dispatch(transaction);
              })
              .catch((err) => {
                const msg =
                  err instanceof Error
                    ? err.message
                    : 'อัปโหลดรูปภาพไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
                onUploadErrorRef.current?.(msg);
              });
            return true;
          }
        }
        return false;
      },
      // Direct paste of images -> upload via backend media API
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (items) {
          for (let i = 0; i < items.length; i++) {
            if (items[i].type.startsWith('image/')) {
              const file = items[i].getAsFile();
              if (file) {
                event.preventDefault();
                void uploadImageFile(file)
                  .then((src) => {
                    const { schema } = view.state;
                    const node = schema.nodes.image.create({
                      src,
                      alt: file.name || 'ภาพประกอบบทความ',
                    });
                    const transaction = view.state.tr.replaceSelectionWith(node);
                    view.dispatch(transaction);
                  })
                  .catch((err) => {
                    const msg =
                      err instanceof Error
                        ? err.message
                        : 'อัปโหลดรูปภาพไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
                    onUploadErrorRef.current?.(msg);
                  });
                return true;
              }
            }
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Sync external content update (e.g. after GET /admin/articles/:id resolves)
  useEffect(() => {
    if (editor && !editor.isFocused && content !== editor.getHTML()) {
      editor.commands.setContent(content || '', { emitUpdate: false });
    }
  }, [content, editor]);

  // Drag handle to resize editor vertically
  const handleResizeMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    resizeStartYRef.current = e.clientY;
    resizeStartHeightRef.current = editorHeight;

    const handleMouseMove = (moveEvent: globalThis.MouseEvent) => {
      if (resizeStartYRef.current === null) return;
      const delta = moveEvent.clientY - resizeStartYRef.current;
      const next = Math.min(1800, Math.max(360, resizeStartHeightRef.current + delta));
      setEditorHeight(next);
      setIsExpanded(next >= 800);
    };

    const handleMouseUp = () => {
      resizeStartYRef.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const toggleExpandHeight = () => {
    if (isExpanded) {
      setEditorHeight(520);
      setIsExpanded(false);
    } else {
      setEditorHeight(880);
      setIsExpanded(true);
    }
  };

  if (!editor) {
    return (
      <div className="w-full min-h-[520px] p-6 flex items-center justify-center text-gray-400 font-serif bg-white rounded-[16px] border border-[#DFDFE0]">
        กำลังโหลด Editor...
      </div>
    );
  }

  // Helper: get current block node type (`paragraph`, `heading`, or `blockquote`)
  const getActiveBlockType = (): 'heading' | 'blockquote' | 'paragraph' => {
    if (editor.isActive('heading')) return 'heading';
    if (editor.isActive('blockquote')) return 'blockquote';
    return 'paragraph';
  };

  const currentBlockAttrs = editor.getAttributes(getActiveBlockType());
  const currentAlign = (currentBlockAttrs.textAlign as string) || 'left';
  const currentIndent = Number(currentBlockAttrs.indent) || 0;
  const activeTextColor = (editor.getAttributes('textColor').color as string) || '#1A1C1C';
  const activeHighlight = (editor.getAttributes('highlight').color as string) || '';
  const activeFontSize = (editor.getAttributes('fontSize').size as string) || '';

  const applyAlignment = (align: 'left' | 'center' | 'right' | 'justify') => {
    const blockType = getActiveBlockType();
    editor
      .chain()
      .focus()
      .updateAttributes(blockType, { textAlign: align === 'left' ? null : align })
      .run();
  };

  const applyIndent = (delta: 1 | -1) => {
    if (editor.isActive('bulletList') || editor.isActive('orderedList')) {
      if (delta > 0) {
        editor.chain().focus().sinkListItem('listItem').run();
      } else {
        editor.chain().focus().liftListItem('listItem').run();
      }
      return;
    }
    const blockType = getActiveBlockType();
    const nextIndent = Math.min(6, Math.max(0, currentIndent + delta));
    editor.chain().focus().updateAttributes(blockType, { indent: nextIndent }).run();
  };

  const applyTextColor = (color: string) => {
    if (!color || color === '#1A1C1C') {
      editor.chain().focus().unsetMark('textColor').run();
    } else {
      editor.chain().focus().setMark('textColor', { color }).run();
    }
    setOpenMenu(null);
  };

  const applyHighlight = (color: string) => {
    if (!color) {
      editor.chain().focus().unsetMark('highlight').run();
    } else {
      editor.chain().focus().setMark('highlight', { color }).run();
    }
    setOpenMenu(null);
  };

  const applyFontSize = (size: string) => {
    if (!size) {
      editor.chain().focus().unsetMark('fontSize').run();
    } else {
      editor.chain().focus().setMark('fontSize', { size }).run();
    }
    setOpenMenu(null);
  };

  const clearFormatting = () => {
    const blockType = getActiveBlockType();
    editor
      .chain()
      .focus()
      .unsetAllMarks()
      .updateAttributes(blockType, { textAlign: null, indent: 0 })
      .run();
  };

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('ใส่ URL ลิงก์:', previousUrl || 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const handleOpenImageModal = () => {
    setImageUrlInput('');
    setUploadedImageUrl(null);
    setImageUploadError(null);
    setImageCaption('');
    setIsImageModalOpen(true);
  };

  const handleModalImageUpload = async (file: File) => {
    setImageUploadError(null);
    try {
      const url = await uploadImageFile(file);
      setUploadedImageUrl(url);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'อัปโหลดรูปภาพไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
      setImageUploadError(msg);
      onUploadErrorRef.current?.(msg);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void handleModalImageUpload(file);
    }
  };

  const handleFileDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleModalImageUpload(file);
    }
  };

  const handleInsertImage = () => {
    const src = imageTab === 'upload' ? uploadedImageUrl : imageUrlInput.trim();
    if (!src) return;

    const safeCaption = imageCaption
      .trim()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    if (safeCaption) {
      editor
        .chain()
        .focus()
        .insertContent(
          `<figure class="my-6 flex flex-col items-center"><img src="${src}" alt="${safeCaption}" class="rounded-[12px] shadow-sm max-w-full max-h-[500px] object-contain mx-auto" /><figcaption class="text-center text-[13px] text-gray-500 font-serif mt-2 italic">${safeCaption}</figcaption></figure><p></p>`,
        )
        .run();
    } else {
      editor.chain().focus().setImage({ src, alt: 'ภาพประกอบบทความ' }).run();
    }

    setIsImageModalOpen(false);
    setUploadedImageUrl(null);
    setImageUploadError(null);
    setImageUrlInput('');
    setImageCaption('');
  };

  const btnClass = (active: boolean) =>
    `w-8 h-8 rounded-[6px] flex items-center justify-center transition-colors border-none cursor-pointer shrink-0 ${
      active
        ? 'bg-[#FCEFF4] text-[#DE5D8F]'
        : 'hover:bg-[#ECECEC] text-[#404041] bg-transparent'
    }`;

  const plainText = editor.getText().trim();
  const charCount = plainText.length;

  return (
    <div className="w-full flex flex-col bg-white rounded-[16px] border border-[#DFDFE0] shadow-xs relative">
      {/* ── Two-Row Rich Text Toolbar (matching reference layout) ── */}
      <div
        ref={toolbarRef}
        className="flex flex-col border-b border-[#DFDFE0] bg-[#F7F8F9] rounded-t-[16px] select-none"
      >
        {/* Row 1: History, Media, Blockquote, Headings, Expand Height */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#ECECEC] flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            {/* Undo / Redo */}
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className="w-8 h-8 rounded-[6px] flex items-center justify-center hover:bg-[#ECECEC] text-[#404041] border-none bg-transparent cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="เลิกทำ (Ctrl+Z)"
            >
              <UndoIcon size={15} />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className="w-8 h-8 rounded-[6px] flex items-center justify-center hover:bg-[#ECECEC] text-[#404041] border-none bg-transparent cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="ทำซ้ำ (Ctrl+Y)"
            >
              <RedoIcon size={15} />
            </button>

            <div className="w-[1px] h-5 bg-[#DFDFE0] mx-1" />

            {/* Link & Image */}
            <button
              type="button"
              onClick={setLink}
              className={btnClass(editor.isActive('link'))}
              title="แทรกลิงก์"
            >
              <LinkIcon size={16} />
            </button>
            <button
              type="button"
              onClick={handleOpenImageModal}
              className="px-2.5 h-8 rounded-[6px] flex items-center gap-1.5 hover:bg-[#FCEFF4] hover:text-[#DE5D8F] text-[#404041] border-none bg-transparent cursor-pointer transition-colors font-serif font-bold text-[13px]"
              title="แทรกรูปภาพในบทความ (อัปโหลด หรือ URL)"
            >
              <ImageIcon size={16} />
              <span>แทรกรูปภาพ</span>
            </button>

            <div className="w-[1px] h-5 bg-[#DFDFE0] mx-1" />

            {/* Blockquote */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={btnClass(editor.isActive('blockquote'))}
              title="คำคม / ข้อความอ้างอิง (Blockquote)"
            >
              <QuoteIcon size={16} />
            </button>

            <div className="w-[1px] h-5 bg-[#DFDFE0] mx-1" />

            {/* Headings H1 / H2 / H3 */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              className={btnClass(editor.isActive('heading', { level: 1 }))}
              title="หัวข้อใหญ่ (Heading 1)"
            >
              <Heading1Icon size={16} />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={btnClass(editor.isActive('heading', { level: 2 }))}
              title="หัวข้อย่อย (Heading 2)"
            >
              <Heading2Icon size={16} />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              className={btnClass(editor.isActive('heading', { level: 3 }))}
              title="หัวข้อย่อยระดับ 3 (Heading 3)"
            >
              <Heading3Icon size={16} />
            </button>
          </div>

          {/* Expand / Collapse Height Toggle */}
          <button
            type="button"
            onClick={toggleExpandHeight}
            className="px-2.5 h-8 rounded-[6px] flex items-center gap-1.5 hover:bg-[#FCEFF4] hover:text-[#DE5D8F] text-[#6D6D6D] border border-[#DFDFE0] bg-white cursor-pointer transition-colors font-serif font-bold text-[12px]"
            title={isExpanded ? 'ย่อความสูงพื้นที่เขียน' : 'ขยายความสูงพื้นที่เขียน'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{isExpanded ? 'ย่อพื้นที่เขียน' : 'ขยายพื้นที่เขียน'}</span>
          </button>
        </div>

        {/* Row 2: Text Formatting, Lists, Indent, Align, Colors, Font Size, Clear */}
        <div className="flex items-center gap-1 px-3 py-2 flex-wrap">
          {/* Bold / Italic / Underline / Strike / Subscript / Superscript / Divider */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={btnClass(editor.isActive('bold'))}
            title="ตัวหนา (Ctrl+B)"
          >
            <BoldIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={btnClass(editor.isActive('italic'))}
            title="ตัวเอียง (Ctrl+I)"
          >
            <ItalicIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={btnClass(editor.isActive('underline'))}
            title="ขีดเส้นใต้ (Ctrl+U)"
          >
            <UnderlineIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={btnClass(editor.isActive('strike'))}
            title="ขีดฆ่า (Strikethrough)"
          >
            <StrikeIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleMark('subscript').run()}
            className={btnClass(editor.isActive('subscript'))}
            title="ตัวห้อย (Subscript)"
          >
            <SubscriptIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleMark('superscript').run()}
            className={btnClass(editor.isActive('superscript'))}
            title="ตัวยก (Superscript)"
          >
            <SuperscriptIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            className="w-8 h-8 rounded-[6px] flex items-center justify-center hover:bg-[#ECECEC] text-[#404041] border-none bg-transparent cursor-pointer transition-colors"
            title="แทรกเส้นคั่นแนวนอน"
          >
            <MinusIcon size={16} />
          </button>

          <div className="w-[1px] h-5 bg-[#DFDFE0] mx-1" />

          {/* Numbered List / Bullet List */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={btnClass(editor.isActive('orderedList'))}
            title="รายการแบบลำดับเลข (Numbered List)"
          >
            <ListOrderedIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={btnClass(editor.isActive('bulletList'))}
            title="รายการแบบจุด (Bullet List)"
          >
            <ListIcon size={16} />
          </button>

          <div className="w-[1px] h-5 bg-[#DFDFE0] mx-1" />

          {/* Outdent / Indent */}
          <button
            type="button"
            onClick={() => applyIndent(-1)}
            disabled={
              !editor.isActive('bulletList') &&
              !editor.isActive('orderedList') &&
              currentIndent <= 0
            }
            className="w-8 h-8 rounded-[6px] flex items-center justify-center hover:bg-[#ECECEC] text-[#404041] border-none bg-transparent cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="ลดการเยื้อง (Outdent)"
          >
            <OutdentIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => applyIndent(1)}
            className={btnClass(currentIndent > 0)}
            title="เพิ่มการเยื้อง (Indent)"
          >
            <IndentIcon size={16} />
          </button>

          <div className="w-[1px] h-5 bg-[#DFDFE0] mx-1" />

          {/* Text Alignment: Left / Center / Right / Justify */}
          <button
            type="button"
            onClick={() => applyAlignment('left')}
            className={btnClass(currentAlign === 'left')}
            title="จัดชิดซ้าย"
          >
            <AlignLeftIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => applyAlignment('center')}
            className={btnClass(currentAlign === 'center')}
            title="จัดกึ่งกลาง"
          >
            <AlignCenterIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => applyAlignment('right')}
            className={btnClass(currentAlign === 'right')}
            title="จัดชิดขวา"
          >
            <AlignRightIcon size={16} />
          </button>
          <button
            type="button"
            onClick={() => applyAlignment('justify')}
            className={btnClass(currentAlign === 'justify')}
            title="จัดชิดขอบทั้งสองด้าน (Justify)"
          >
            <AlignJustifyIcon size={16} />
          </button>

          <div className="w-[1px] h-5 bg-[#DFDFE0] mx-1" />

          {/* Text Color Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'color' ? null : 'color')}
              className="px-1.5 h-8 rounded-[6px] flex items-center gap-0.5 hover:bg-[#ECECEC] text-[#404041] border-none bg-transparent cursor-pointer transition-colors"
              title="สีตัวอักษร"
            >
              <span className="flex flex-col items-center leading-none">
                <span className="font-serif font-bold text-[14px]">A</span>
                <span
                  className="w-4 h-[3px] rounded-full mt-0.5"
                  style={{ backgroundColor: activeTextColor }}
                />
              </span>
              <ChevronDown size={12} className="text-gray-500" />
            </button>

            {openMenu === 'color' && (
              <div className="absolute left-0 top-9 z-40 bg-white border border-[#DFDFE0] rounded-[12px] shadow-lg p-2.5 w-[184px]">
                <div className="grid grid-cols-5 gap-1.5 mb-2">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => applyTextColor(c.value)}
                      title={c.label}
                      className={`w-7 h-7 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                        activeTextColor.toLowerCase() === c.value.toLowerCase()
                          ? 'ring-2 ring-[#DE5D8F] ring-offset-1 border-white'
                          : 'border-gray-200'
                      }`}
                      style={{ backgroundColor: c.value }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => applyTextColor('#1A1C1C')}
                  className="w-full py-1 text-[12px] font-serif font-bold text-[#6D6D6D] hover:text-[#DE5D8F] hover:bg-[#FCEFF4] rounded-[6px] border-none bg-transparent cursor-pointer"
                >
                  คืนค่าสีปกติ
                </button>
              </div>
            )}
          </div>

          {/* Highlight / Background Color Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'highlight' ? null : 'highlight')}
              className="px-1.5 h-8 rounded-[6px] flex items-center gap-0.5 hover:bg-[#ECECEC] text-[#404041] border-none bg-transparent cursor-pointer transition-colors"
              title="สีพื้นหลัง / ไฮไลต์ข้อความ"
            >
              <span
                className="w-5 h-5 rounded-[4px] flex items-center justify-center font-serif font-bold text-[13px] border border-gray-300"
                style={{
                  backgroundColor: activeHighlight || '#404041',
                  color: activeHighlight ? '#1A1C1C' : '#FFFFFF',
                }}
              >
                A
              </span>
              <ChevronDown size={12} className="text-gray-500" />
            </button>

            {openMenu === 'highlight' && (
              <div className="absolute left-0 top-9 z-40 bg-white border border-[#DFDFE0] rounded-[12px] shadow-lg p-2.5 w-[184px]">
                <div className="grid grid-cols-3 gap-1.5 mb-2">
                  {HIGHLIGHT_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => applyHighlight(c.value)}
                      title={c.label}
                      className="h-7 rounded-[6px] border border-gray-200 cursor-pointer transition-transform hover:scale-105 text-[11px] font-serif font-bold text-[#404041]"
                      style={{ backgroundColor: c.value }}
                    >
                      กข
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => applyHighlight('')}
                  className="w-full py-1 text-[12px] font-serif font-bold text-[#6D6D6D] hover:text-[#DE5D8F] hover:bg-[#FCEFF4] rounded-[6px] border-none bg-transparent cursor-pointer"
                >
                  ลบไฮไลต์
                </button>
              </div>
            )}
          </div>

          {/* Font Size Dropdown (Ab) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'fontSize' ? null : 'fontSize')}
              className={`px-2 h-8 rounded-[6px] flex items-center gap-1 border-none cursor-pointer transition-colors font-serif font-bold text-[13px] ${
                activeFontSize
                  ? 'bg-[#FCEFF4] text-[#DE5D8F]'
                  : 'hover:bg-[#ECECEC] text-[#404041] bg-transparent'
              }`}
              title="ขนาดตัวอักษร"
            >
              <span>Ab</span>
              <ChevronDown size={12} className="text-gray-500" />
            </button>

            {openMenu === 'fontSize' && (
              <div className="absolute right-0 sm:left-0 top-9 z-40 bg-white border border-[#DFDFE0] rounded-[12px] shadow-lg p-1.5 w-[150px] flex flex-col gap-0.5">
                {FONT_SIZES.map((fs) => (
                  <button
                    key={fs.label}
                    type="button"
                    onClick={() => applyFontSize(fs.value)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-[6px] font-serif font-bold text-[13px] border-none cursor-pointer transition-colors ${
                      activeFontSize === fs.value
                        ? 'bg-[#FCEFF4] text-[#DE5D8F]'
                        : 'bg-transparent text-[#404041] hover:bg-[#F7F8F9]'
                    }`}
                  >
                    {fs.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Clear Formatting */}
          <button
            type="button"
            onClick={clearFormatting}
            className="w-8 h-8 rounded-[6px] flex items-center justify-center hover:bg-[#ECECEC] text-[#404041] border-none bg-transparent cursor-pointer transition-colors"
            title="ล้างรูปแบบข้อความ (Clear Formatting)"
          >
            <ClearFormatIcon size={16} />
          </button>
        </div>
      </div>

      {/* ── Resizable Editor Body ── */}
      <div
        className="w-full bg-white cursor-text overflow-y-auto"
        style={{ minHeight: `${editorHeight}px`, height: `${editorHeight}px` }}
        onClick={() => {
          if (!editor.isFocused) editor.commands.focus();
        }}
      >
        <EditorContent editor={editor} className="h-full" />
      </div>

      {/* ── Footer Hint + Word Count + Drag-to-Resize Handle ── */}
      <div className="px-5 py-2 border-t border-gray-100 bg-[#FAFAFA] text-[12px] text-gray-500 font-serif flex items-center justify-between gap-3 flex-wrap">
        <span className="flex items-center gap-1.5">
          {isUploadingImage ? (
            <>
              <Loader2 size={13} className="animate-spin text-[#DE5D8F]" />
              <span className="text-[#DE5D8F] font-bold">
                กำลังอัปโหลดรูปภาพไปยังระบบ...
              </span>
            </>
          ) : (
            'สามารถคลิก "แทรกรูปภาพ" หรือลาก/วางรูป (Ctrl+V) ในเนื้อหาได้โดยตรง'
          )}
        </span>
        <span className="text-[#8B8B8C] font-bold">
          {charCount.toLocaleString()} ตัวอักษร
        </span>
      </div>

      {/* Bottom Drag Handle to make the editor as tall as needed */}
      <div
        onMouseDown={handleResizeMouseDown}
        role="separator"
        aria-orientation="horizontal"
        title="ลากขึ้น-ลงเพื่อปรับความสูงพื้นที่เขียนบทความ"
        className="w-full h-4 bg-[#F7F8F9] hover:bg-[#FCEFF4] border-t border-[#ECECEC] rounded-b-[16px] flex items-center justify-center cursor-ns-resize transition-colors text-[#99999A] hover:text-[#DE5D8F] select-none"
      >
        <GripHorizontal size={16} />
      </div>

      {/* ── Modal แทรกรูปภาพในเนื้อหา ── */}
      {isImageModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 font-serif"
          onClick={() => setIsImageModalOpen(false)}
        >
          <div
            className="bg-white rounded-[20px] shadow-2xl border border-gray-200 w-full max-w-[520px] p-6 flex flex-col gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-[20px] font-bold text-[#1A1C1C] m-0">
                แทรกรูปภาพในเนื้อหาบทความ
              </h3>
              <button
                type="button"
                onClick={() => setIsImageModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-black hover:bg-gray-100 border-none bg-transparent cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 gap-4">
              <button
                type="button"
                onClick={() => setImageTab('upload')}
                className={`pb-2.5 text-[15px] font-bold cursor-pointer border-none bg-transparent transition-colors ${
                  imageTab === 'upload'
                    ? 'text-[#DE5D8F] border-b-2 border-[#DE5D8F]'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                อัปโหลดจากคอมพิวเตอร์
              </button>
              <button
                type="button"
                onClick={() => setImageTab('url')}
                className={`pb-2.5 text-[15px] font-bold cursor-pointer border-none bg-transparent transition-colors ${
                  imageTab === 'url'
                    ? 'text-[#DE5D8F] border-b-2 border-[#DE5D8F]'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                ระบุ URL รูปภาพ
              </button>
            </div>

            {/* Tab 1: Upload */}
            {imageTab === 'upload' && (
              <div className="flex flex-col gap-3">
                <input
                  type="file"
                  ref={imageFileInputRef}
                  onChange={handleFileChange}
                  accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
                  className="hidden"
                />

                {isUploadingImage ? (
                  <div className="rounded-[12px] border border-[#DFDFE0] bg-[#F7F8F9] p-8 flex flex-col items-center justify-center gap-2 text-center">
                    <Loader2 size={24} className="animate-spin text-[#DE5D8F]" />
                    <p className="font-bold text-[#404041] m-0 text-[14px]">
                      กำลังอัปโหลดรูปภาพ...
                    </p>
                  </div>
                ) : uploadedImageUrl ? (
                  <div className="relative rounded-[12px] overflow-hidden border border-gray-200 max-h-[240px] flex items-center justify-center bg-gray-50">
                    <img
                      src={uploadedImageUrl}
                      alt="Preview"
                      className="max-h-[240px] max-w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setUploadedImageUrl(null)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center border-none cursor-pointer hover:bg-black/80"
                      title="เลือกรูปใหม่"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => imageFileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(true);
                    }}
                    onDragLeave={() => setIsDraggingFile(false)}
                    onDrop={handleFileDrop}
                    className={`border rounded-[12px] p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors text-center ${
                      isDraggingFile
                        ? 'border-[#BBBBBB] bg-[#ECECEC]'
                        : 'border-[#DFDFE0] bg-[#F7F8F9] hover:bg-[#ECECEC]/70'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#ECECEC] flex items-center justify-center text-[#6D6D6D]">
                      <UploadCloud size={20} />
                    </div>
                    <p className="font-bold text-[#404041] m-0 text-[14px]">
                      คลิกเพื่อเลือกรูป หรือลากรูปภาพมาวางที่นี่
                    </p>
                    <p className="text-[#6D6D6D] m-0 text-[12px]">
                      PNG, JPG, GIF, WebP ไม่เกิน 15MB (อัปโหลดไปยังระบบจริง)
                    </p>
                  </div>
                )}

                {imageUploadError && (
                  <p className="text-[13px] text-[#D52048] m-0 font-bold">
                    {imageUploadError}
                  </p>
                )}
              </div>
            )}

            {/* Tab 2: URL */}
            {imageTab === 'url' && (
              <div className="flex flex-col gap-2">
                <label className="text-[14px] font-bold text-gray-700">
                  URL ของรูปภาพ *
                </label>
                <input
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-gray-200 outline-none text-[15px] font-serif focus:border-[#DE5D8F]"
                />
                {imageUrlInput.trim() && (
                  <div className="mt-2 rounded-[10px] overflow-hidden border border-gray-100 max-h-[160px] flex items-center justify-center bg-gray-50 p-2">
                    <img
                      src={imageUrlInput.trim()}
                      alt="Preview"
                      className="max-h-[140px] object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Caption */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] font-bold text-gray-700">
                คำบรรยายภาพ (Caption / Alt Text - ไม่บังคับ)
              </label>
              <input
                type="text"
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
                placeholder="เช่น ภาพประกอบ: งานสาราณียกร ประจำปี 2569"
                className="w-full px-3.5 py-2 rounded-[10px] border border-gray-200 outline-none text-[14px] font-serif focus:border-[#DE5D8F]"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsImageModalOpen(false)}
                className="px-5 py-2 rounded-[8px] bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-[14px] border-none cursor-pointer transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleInsertImage}
                disabled={
                  isUploadingImage ||
                  (imageTab === 'upload'
                    ? !uploadedImageUrl
                    : !imageUrlInput.trim())
                }
                className="px-6 py-2 rounded-[8px] bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
              >
                แทรกรูปภาพ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editor CSS styles for ProseMirror content */}
      <style>{`
        .tiptap-content p {
          margin-bottom: 1rem;
        }
        .tiptap-content h1 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
          color: #1A1C1C;
        }
        .tiptap-content h2 {
          font-size: 1.35rem;
          font-weight: 700;
          margin-top: 1.25rem;
          margin-bottom: 0.5rem;
          color: #1A1C1C;
        }
        .tiptap-content h3 {
          font-size: 1.15rem;
          font-weight: 700;
          margin-top: 1rem;
          margin-bottom: 0.5rem;
          color: #2B2B2B;
        }
        .tiptap-content s {
          text-decoration: line-through;
        }
        .tiptap-content u {
          text-decoration: underline;
        }
        .tiptap-content sub {
          font-size: 0.75em;
          vertical-align: sub;
        }
        .tiptap-content sup {
          font-size: 0.75em;
          vertical-align: super;
        }
        .tiptap-content hr {
          border: none;
          border-top: 1px solid #DFDFE0;
          margin: 1.5rem 0;
        }
        .tiptap-content ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .tiptap-content ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .tiptap-content blockquote {
          border-left: 3px solid #DE5D8F;
          padding-left: 1rem;
          font-style: italic;
          color: #555;
          margin: 1.25rem 0;
          background: #FDF8FA;
          padding: 0.75rem 1rem;
          border-radius: 0 8px 8px 0;
        }
        .tiptap-content img {
          max-width: 100%;
          height: auto;
          border-radius: 12px;
          margin: 1.5rem auto;
          display: block;
        }
        .tiptap-content figure {
          margin: 1.5rem auto;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .tiptap-content figcaption {
          font-size: 0.875rem;
          color: #6D6D6D;
          margin-top: 0.5rem;
          text-align: center;
          font-style: italic;
        }
      `}</style>
    </div>
  );
}

export default TiptapEditor;
