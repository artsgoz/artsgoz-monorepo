import {
  useState,
  useRef,
  useEffect,
  useCallback,
  ChangeEvent,
  DragEvent,
} from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  ChevronLeft,
  Eye,
  ArrowLeft,
  UploadCloud,
  Check,
  X,
  Bookmark,
  Share2,
  Calendar,
  Clock,
  ExternalLink,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AksornsaraLayout } from './AksornsaraLayout';
import { TiptapEditor } from './components/TiptapEditor';
import {
  articlesService,
  BackofficeArticle,
} from './services/articlesService';
import {
  aksornsaraApi,
  ApiHttpError,
  getPublicArticleUrl,
} from './services/apiClient';

const MAX_COVER_IMAGE_BYTES = 15 * 1024 * 1024; // 15MB (matches artsgoz-backend)

const BASE_CATEGORIES = [
  { id: '2569', name: 'ปี 2569', checked: false },
  { id: '2568', name: 'ปี 2568', checked: false },
  { id: '2567', name: 'ปี 2567', checked: false },
  { id: '2566', name: 'ปี 2566', checked: false },
  { id: '2565', name: 'ปี 2565', checked: false },
  { id: '2564', name: 'ปี 2564', checked: false },
];

const toBuddhistYear = (yearStr?: string | number): string => {
  if (!yearStr) return '';
  const str = String(yearStr).trim();
  let candidate = str;
  if (str.includes('/')) {
    const parts = str.split('/');
    candidate = parts[parts.length - 1];
  }
  const match = candidate.match(/\d+/);
  if (!match) return '';
  const num = parseInt(match[0], 10);
  if (isNaN(num)) return '';
  if (num >= 2500) return String(num);
  if (num >= 2000 && num < 2100) return String(num + 543);
  if (num < 100) {
    return num > 40 ? String(2500 + num) : String(2000 + num + 543);
  }
  return String(num);
};

const formatYearTag = (year?: string | number, fallbackDate?: string): string => {
  if (year) {
    const be = toBuddhistYear(year);
    if (be) return `ปี ${be}`;
  }
  if (fallbackDate) {
    const be = toBuddhistYear(fallbackDate);
    if (be) return `ปี ${be}`;
  }
  return 'ปี 2569';
};

const formatDateTimeLocal = (iso?: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hr = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yr}-${mo}-${day}T${hr}:${min}`;
};

const formatThaiDisplayDate = (iso?: string | null): string => {
  const d = iso ? new Date(iso) : new Date();
  const target = Number.isNaN(d.getTime()) ? new Date() : d;
  const day = String(target.getDate()).padStart(2, '0');
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const yr = target.getFullYear() + 543;
  const hours = String(target.getHours()).padStart(2, '0');
  const mins = String(target.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${yr} , ${hours}:${mins}`;
};

const buildCategoriesState = (
  article?: BackofficeArticle,
): { id: string; name: string; checked: boolean }[] => {
  const base = BASE_CATEGORIES.map((c) => ({ ...c }));
  if (!article) return base;

  const initialYear = article.year ? formatYearTag(article.year) : null;
  const initialCats =
    article.categories && article.categories.length > 0
      ? article.categories
      : article.category
        ? [article.category]
        : [];
  const normalized = initialCats.map((c) => {
    const be = toBuddhistYear(c);
    if (be && /^ปี\s*\d+$|^\d{4}$/.test(c.trim())) {
      return `ปี ${be}`;
    }
    return c.trim();
  });
  const set = new Set(normalized.filter(Boolean));
  if (initialYear && set.size === 0) set.add(initialYear);

  if (set.size > 0) {
    const mapped = base.map((c) => ({ ...c, checked: set.has(c.name) }));
    const customCats = Array.from(set)
      .filter((c) => !base.some((b) => b.name === c))
      .map((c) => ({ id: `cat-${c}`, name: c, checked: true }));
    return [...mapped, ...customCats];
  }
  return base;
};

const formatApiError = (err: unknown, fallback: string): string => {
  if (err instanceof ApiHttpError) {
    if (err.status === 409) {
      return 'URL Slug นี้ถูกใช้งานแล้ว กรุณาเปลี่ยนเป็นชื่ออื่น';
    }
    if (err.status === 403) {
      return 'คุณไม่มีสิทธิ์แก้ไขหรือเปลี่ยนสถานะบทความนี้';
    }
    if (err.status === 404) {
      return 'ไม่พบบทความนี้ในระบบ (อาจถูกลบไปแล้ว)';
    }
    if (err.status === 401) {
      return 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง';
    }
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
};

export function CreateArticlePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');

  // Mode: 'edit' or 'preview'
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');

  // Confirmation Modals
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showUnpublishModal, setShowUnpublishModal] = useState(false);

  // Toast state (success / error)
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Initial article from in-memory cache (if navigated from list)
  const cachedArticle = editId ? articlesService.getById(editId) : undefined;

  // Fetch / Loading / Saving states
  const [isLoadingArticle, setIsLoadingArticle] = useState(
    () => Boolean(editId && !cachedArticle),
  );
  const [loadError, setLoadError] = useState<{
    title: string;
    detail: string;
  } | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [isSaving, setIsSaving] = useState<
    'draft' | 'publish' | 'unpublish' | null
  >(null);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingEditorImage, setIsUploadingEditorImage] = useState(false);

  // Track persisted article status & publishedAt
  const [articleStatus, setArticleStatus] = useState<
    BackofficeArticle['status']
  >(() => cachedArticle?.status || 'ร่างบทความ');
  const [originalPublishedAt, setOriginalPublishedAt] = useState<string | null>(
    () => cachedArticle?.publishedAt || null,
  );

  // Dirty tracking so we don't clobber edits or falsely prompt beforeunload
  const [isDirty, setIsDirty] = useState(false);
  const isDirtyRef = useRef(false);
  const markDirty = useCallback(() => {
    isDirtyRef.current = true;
    setIsDirty(true);
  }, []);

  // Form Fields initialized from cached article or blank
  const [title, setTitle] = useState(() => cachedArticle?.title || '');
  const [content, setContent] = useState(
    () =>
      cachedArticle?.contentHtml ||
      (cachedArticle?.excerpt ? `<p>${cachedArticle.excerpt}</p>` : ''),
  );
  const [author, setAuthor] = useState(() => cachedArticle?.author || '');
  const [proofreader, setProofreader] = useState(
    () => cachedArticle?.proofreader || '',
  );
  const [illustrator, setIllustrator] = useState(
    () => cachedArticle?.illustrator || '',
  );
  const [year, setYear] = useState(
    () =>
      toBuddhistYear(cachedArticle?.year || cachedArticle?.publishedAt) ||
      '2569',
  );

  // References (รายการอ้างอิง)
  const [references, setReferences] = useState<string[]>(
    () => cachedArticle?.references || [],
  );
  const [referenceInput, setReferenceInput] = useState('');

  // Footnotes (เชิงอรรถ)
  const [footnotes, setFootnotes] = useState<string[]>(
    () => cachedArticle?.footnotes || [],
  );
  const [footnoteInput, setFootnoteInput] = useState('');

  // Cover Image
  const [coverImage, setCoverImage] = useState<string | null>(
    () => cachedArticle?.coverImage || cachedArticle?.imageUrl || null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sidebar Settings
  const [visibility, setVisibility] = useState<'สาธารณะ' | 'ส่วนตัว'>(
    () => cachedArticle?.visibility || 'สาธารณะ',
  );
  const [scheduleType, setScheduleType] = useState<'immediate' | 'scheduled'>(
    () => {
      if (cachedArticle?.publishedAt) {
        const pubTime = new Date(cachedArticle.publishedAt).getTime();
        if (!Number.isNaN(pubTime) && pubTime > Date.now()) return 'scheduled';
      }
      return 'immediate';
    },
  );
  const [scheduledDateTime, setScheduledDateTime] = useState(() =>
    formatDateTimeLocal(cachedArticle?.publishedAt),
  );
  const publishDateDisplay = formatThaiDisplayDate(originalPublishedAt);

  // Categories
  const [categories, setCategories] = useState<
    { id: string; name: string; checked: boolean }[]
  >(() => buildCategoriesState(cachedArticle));
  const [newCatName, setNewCatName] = useState('');
  const [showAddCatInput, setShowAddCatInput] = useState(false);

  // Tags
  const [tags, setTags] = useState<string[]>(() => cachedArticle?.tags || []);
  const [tagInput, setTagInput] = useState('');

  // SEO Settings
  const [slug, setSlug] = useState(() => cachedArticle?.slug || '');
  const [metaDesc, setMetaDesc] = useState(
    () => cachedArticle?.metaDescription || cachedArticle?.excerpt || '',
  );

  // Drag and Drop Cover Image State
  const [isDragging, setIsDragging] = useState(false);

  // Focus trap ref for confirmation modal
  const modalRef = useRef<HTMLDivElement>(null);

  const isEditingPublished = Boolean(editId && articleStatus === 'เผยแพร่แล้ว');
  const isBusy = Boolean(
    isSaving || isUploadingCover || isUploadingEditorImage,
  );

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ message, type });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, type === 'error' ? 4500 : 3000);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const applyArticleToForm = useCallback((article: BackofficeArticle) => {
    setTitle(article.title || '');
    setContent(
      article.contentHtml || (article.excerpt ? `<p>${article.excerpt}</p>` : ''),
    );
    setAuthor(article.author || '');
    setProofreader(article.proofreader || '');
    setIllustrator(article.illustrator || '');
    setYear(toBuddhistYear(article.year || article.publishedAt) || '2569');
    setReferences(Array.isArray(article.references) ? article.references : []);
    setFootnotes(Array.isArray(article.footnotes) ? article.footnotes : []);
    setCoverImage(article.coverImage || article.imageUrl || null);
    setVisibility(article.visibility || 'สาธารณะ');
    setArticleStatus(article.status || 'ร่างบทความ');
    setOriginalPublishedAt(article.publishedAt || null);

    if (article.publishedAt) {
      const pubTime = new Date(article.publishedAt).getTime();
      setScheduleType(
        !Number.isNaN(pubTime) && pubTime > Date.now()
          ? 'scheduled'
          : 'immediate',
      );
      setScheduledDateTime(formatDateTimeLocal(article.publishedAt));
    } else {
      setScheduleType('immediate');
      setScheduledDateTime('');
    }

    setCategories(buildCategoriesState(article));
    setTags(Array.isArray(article.tags) ? article.tags : []);
    setSlug(article.slug || '');
    setMetaDesc(article.metaDescription || article.excerpt || '');
    isDirtyRef.current = false;
    setIsDirty(false);
  }, []);

  const resetBlankForm = useCallback(() => {
    setTitle('');
    setContent('');
    setAuthor('');
    setProofreader('');
    setIllustrator('');
    setYear('2569');
    setReferences([]);
    setReferenceInput('');
    setFootnotes([]);
    setFootnoteInput('');
    setCoverImage(null);
    setVisibility('สาธารณะ');
    setArticleStatus('ร่างบทความ');
    setOriginalPublishedAt(null);
    setScheduleType('immediate');
    setScheduledDateTime('');
    setCategories(buildCategoriesState());
    setTags([]);
    setTagInput('');
    setSlug('');
    setMetaDesc('');
    isDirtyRef.current = false;
    setIsDirty(false);
  }, []);

  // Load full article from real backend via GET /admin/articles/:id
  useEffect(() => {
    let cancelled = false;

    if (!editId) {
      setLoadError(null);
      setIsLoadingArticle(false);
      resetBlankForm();
      return;
    }

    const cached = articlesService.getById(editId);
    if (cached) {
      applyArticleToForm(cached);
      setIsLoadingArticle(false);
    } else {
      setIsLoadingArticle(true);
    }
    setLoadError(null);

    void articlesService
      .fetchById(editId)
      .then((fresh) => {
        if (cancelled) return;
        if (!isDirtyRef.current) {
          applyArticleToForm(fresh);
        } else {
          setArticleStatus(fresh.status);
          setOriginalPublishedAt(fresh.publishedAt || null);
        }
        setLoadError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        if (!cached) {
          if (err instanceof ApiHttpError && err.status === 404) {
            setLoadError({
              title: 'ไม่พบบทความ',
              detail: 'บทความนี้อาจถูกลบไปแล้ว หรือรหัสบทความไม่ถูกต้อง',
            });
          } else {
            setLoadError({
              title: 'ไม่สามารถโหลดข้อมูลบทความได้',
              detail: formatApiError(
                err,
                'กรุณาตรวจสอบการเชื่อมต่อ Backend แล้วลองใหม่อีกครั้ง',
              ),
            });
          }
        } else {
          showToast(
            `แสดงข้อมูลล่าสุดจากแคช (${formatApiError(err, 'เชื่อมต่อระบบไม่ได้')})`,
            'error',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingArticle(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [editId, reloadTick, applyArticleToForm, resetBlankForm, showToast]);

  // Prevent accidental leave when form has unsaved edits
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && !isSaving) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isSaving]);

  // Modal focus trap & Escape key handler (E2E-007)
  useEffect(() => {
    if (!showPublishModal && !showUnpublishModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPublishModal(false);
        setShowUnpublishModal(false);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPublishModal, showUnpublishModal]);

  const uploadCoverFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น', 'error');
      return;
    }
    if (file.size > MAX_COVER_IMAGE_BYTES) {
      showToast('รูปภาพหน้าปกใหญ่เกิน 15MB กรุณาย่อขนาดก่อนอัปโหลด', 'error');
      return;
    }

    setIsUploadingCover(true);
    try {
      const res = await aksornsaraApi.uploadMedia(file);
      setCoverImage(res.url);
      markDirty();
      showToast('อัปโหลดรูปภาพหน้าปกเรียบร้อยแล้ว');
    } catch (err) {
      showToast(
        formatApiError(err, 'อัปโหลดรูปภาพหน้าปกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง'),
        'error',
      );
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void uploadCoverFile(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadCoverFile(file);
    }
  };

  const toggleCategory = (id: string) => {
    markDirty();
    setCategories((prev) => {
      const target = prev.find((c) => c.id === id);
      const willBeChecked = target ? !target.checked : false;
      const updated = prev.map((cat) =>
        cat.id === id ? { ...cat, checked: !cat.checked } : cat,
      );
      if (target && willBeChecked) {
        const be = toBuddhistYear(target.name);
        if (be) {
          setYear(be);
        }
      }
      return updated;
    });
  };

  const handleYearChange = (newYear: string) => {
    markDirty();
    setYear(newYear);
    const be = toBuddhistYear(newYear);
    if (be) {
      const yearName = `ปี ${be}`;
      setCategories((prev) => {
        const exists = prev.some((c) => c.name === yearName);
        if (exists) {
          return prev.map((c) => ({
            ...c,
            checked: c.name === yearName,
          }));
        } else if (be.length === 4) {
          return [
            { id: be, name: yearName, checked: true },
            ...prev.map((c) => ({ ...c, checked: false })),
          ];
        }
        return prev;
      });
    }
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    markDirty();
    setCategories((prev) => [
      ...prev,
      { id: Date.now().toString(), name: newCatName.trim(), checked: true },
    ]);
    setNewCatName('');
    setShowAddCatInput(false);
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed || tags.includes(trimmed)) return;
    markDirty();
    setTags((prev) => [...prev, trimmed]);
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    markDirty();
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleAddReference = () => {
    if (!referenceInput.trim()) return;
    markDirty();
    setReferences((prev) => [...prev, referenceInput.trim()]);
    setReferenceInput('');
  };

  const handleRemoveReference = (index: number) => {
    markDirty();
    setReferences((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddFootnote = () => {
    if (!footnoteInput.trim()) return;
    markDirty();
    setFootnotes((prev) => [...prev, footnoteInput.trim()]);
    setFootnoteInput('');
  };

  const handleRemoveFootnote = (index: number) => {
    markDirty();
    setFootnotes((prev) => prev.filter((_, i) => i !== index));
  };

  const buildArticlePayload = (
    targetStatus: 'เผยแพร่แล้ว' | 'ร่างบทความ',
  ): Partial<BackofficeArticle> => {
    const selectedCats = categories.filter((c) => c.checked).map((c) => c.name);
    const primaryYear = formatYearTag(year);
    const category = selectedCats[0] || primaryYear;
    const plainText = content.replace(/<[^>]+>/g, '').trim();
    const cleanExcerpt = plainText
      ? plainText.length > 180
        ? `${plainText.slice(0, 180)}...`
        : plainText
      : '';
    const finalTitle =
      title.trim() ||
      (targetStatus === 'ร่างบทความ' ? 'บทความฉบับร่าง' : title.trim());
    const finalAuthor = author.trim() || 'ชมรมสาราณียกร';
    const isFutureScheduled =
      scheduleType === 'scheduled' && Boolean(scheduledDateTime);

    let computedPublishedAt: string | undefined;
    if (isFutureScheduled) {
      const parsed = new Date(scheduledDateTime);
      if (!Number.isNaN(parsed.getTime())) {
        computedPublishedAt = parsed.toISOString();
      }
    } else if (targetStatus === 'เผยแพร่แล้ว') {
      computedPublishedAt = originalPublishedAt || new Date().toISOString();
    } else if (originalPublishedAt) {
      computedPublishedAt = originalPublishedAt;
    }

    return {
      title: finalTitle,
      contentHtml: content,
      excerpt: cleanExcerpt,
      author: finalAuthor,
      proofreader: proofreader.trim(),
      illustrator: illustrator.trim(),
      year: year.trim(),
      references,
      footnotes,
      category,
      categories: selectedCats.length > 0 ? selectedCats : [category],
      metaDescription: metaDesc.trim(),
      coverImage: coverImage || undefined,
      imageUrl: coverImage || undefined,
      visibility,
      status: targetStatus,
      tags,
      slug: slug.trim() || undefined,
      publishedAt: computedPublishedAt,
    };
  };

  const validateForSave = (requireBody = true): boolean => {
    if (isUploadingCover || isUploadingEditorImage) {
      showToast('กรุณารอให้อัปโหลดรูปภาพเสร็จก่อนบันทึก', 'error');
      return false;
    }
    if (!title.trim()) {
      showToast('กรุณากรอกชื่อบทความ', 'error');
      return false;
    }
    const cleanContent = content.replace(/<[^>]+>/g, '').trim();
    if (requireBody && !cleanContent) {
      showToast('กรุณากรอกเนื้อหาบทความก่อนบันทึก', 'error');
      return false;
    }
    if (slug.trim() && articlesService.isSlugTaken(slug, editId || undefined)) {
      showToast('URL Slug นี้ถูกใช้งานแล้ว กรุณาเปลี่ยนเป็นชื่ออื่น', 'error');
      return false;
    }
    return true;
  };

  const handleOpenPublishModal = () => {
    if (!validateForSave(true)) return;
    setShowPublishModal(true);
  };

  // Save draft (new article or existing draft)
  const handleSaveDraft = async () => {
    if (isBusy) return;
    // artsgoz-backend requires non-empty title & content on POST/PUT
    if (!validateForSave(true)) return;

    setIsSaving('draft');
    try {
      const payload = buildArticlePayload('ร่างบทความ');
      if (editId) {
        const saved = await articlesService.update(editId, payload);
        setArticleStatus(saved.status);
        setOriginalPublishedAt(saved.publishedAt || originalPublishedAt);
        if (saved.slug) setSlug(saved.slug);
        isDirtyRef.current = false;
        setIsDirty(false);
        showToast('บันทึกร่างบทความเรียบร้อยแล้ว');
      } else {
        const created = await articlesService.create(payload);
        setArticleStatus(created.status);
        setOriginalPublishedAt(created.publishedAt || null);
        if (created.slug) setSlug(created.slug);
        isDirtyRef.current = false;
        setIsDirty(false);
        showToast('บันทึกร่างบทความเรียบร้อยแล้ว');
        navigate(`/aksornsara/create?id=${created.id}`, { replace: true });
      }
    } catch (err) {
      showToast(formatApiError(err, 'บันทึกร่างบทความไม่สำเร็จ'), 'error');
    } finally {
      setIsSaving(null);
    }
  };

  // Update an already-published article directly (keeps status='published' & original published_at)
  const handleSavePublishedChanges = async () => {
    if (!editId || isBusy) return;
    if (!validateForSave(true)) return;

    setIsSaving('publish');
    try {
      const payload = buildArticlePayload('เผยแพร่แล้ว');
      const saved = await articlesService.update(editId, payload);
      setArticleStatus(saved.status);
      setOriginalPublishedAt(saved.publishedAt || originalPublishedAt);
      if (saved.slug) setSlug(saved.slug);
      isDirtyRef.current = false;
      setIsDirty(false);
      showToast('บันทึกการแก้ไขบทความเรียบร้อยแล้ว!');
    } catch (err) {
      showToast(formatApiError(err, 'บันทึกการแก้ไขไม่สำเร็จ'), 'error');
    } finally {
      setIsSaving(null);
    }
  };

  // Explicit unpublish (published -> draft) after confirmation
  const handleConfirmUnpublish = async () => {
    if (!editId || isBusy) return;
    setShowUnpublishModal(false);
    setIsSaving('unpublish');
    try {
      const payload = buildArticlePayload('ร่างบทความ');
      const saved = await articlesService.update(editId, payload);
      setArticleStatus(saved.status);
      if (saved.slug) setSlug(saved.slug);
      isDirtyRef.current = false;
      setIsDirty(false);
      showToast('เปลี่ยนบทความเป็นฉบับร่างเรียบร้อยแล้ว');
    } catch (err) {
      showToast(
        formatApiError(err, 'ไม่สามารถเปลี่ยนสถานะเป็นฉบับร่างได้'),
        'error',
      );
    } finally {
      setIsSaving(null);
    }
  };

  // Publish new article or draft -> published
  const handleConfirmPublish = async () => {
    if (isBusy) return;
    if (!validateForSave(true)) return;
    setShowPublishModal(false);
    setIsSaving('publish');

    try {
      const payload = buildArticlePayload('เผยแพร่แล้ว');
      const saved = editId
        ? await articlesService.update(editId, payload)
        : await articlesService.create(payload);

      setArticleStatus(saved.status);
      setOriginalPublishedAt(saved.publishedAt || null);
      if (saved.slug) setSlug(saved.slug);
      isDirtyRef.current = false;
      setIsDirty(false);
      showToast('เผยแพร่บทความสำเร็จแล้ว!');
      window.setTimeout(() => {
        navigate('/aksornsara/published-articles');
      }, 900);
    } catch (err) {
      showToast(formatApiError(err, 'เผยแพร่บทความไม่สำเร็จ'), 'error');
    } finally {
      setIsSaving(null);
    }
  };

  return (
    <AksornsaraLayout showBackButton={false} showTopSearchBar={false}>
      {/* Toast Notification (Success / Error) */}
      {toast && (
        <div
          role="status"
          className={`fixed top-8 right-8 z-50 px-6 py-3 rounded-[12px] shadow-xl flex items-center gap-2.5 transition-all font-serif text-white ${
            toast.type === 'error' ? 'bg-[#B91C1C]' : 'bg-[#1A1C1C]'
          }`}
          style={{ fontSize: 16 }}
        >
          {toast.type === 'error' ? (
            <AlertCircle size={18} color="#FFFFFF" strokeWidth={2.5} />
          ) : (
            <Check size={18} color="#64A93C" strokeWidth={3} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Confirmation Modal: Publish */}
      {showPublishModal && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
          onClick={() => setShowPublishModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            ref={modalRef}
            className="bg-white rounded-[24px] p-8 md:p-10 shadow-2xl flex flex-col items-center justify-center gap-8 relative"
            style={{
              width: 600,
              maxWidth: '92vw',
              minHeight: 280,
              boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              className="font-bold text-[#1A1C1C] text-center m-0 font-serif"
              style={{ fontSize: 32, lineHeight: '40px' }}
            >
              {editId ? 'ยืนยันการบันทึกและเผยแพร่ ?' : 'ยืนยันการส่งบทความ ?'}
            </h2>

            <div className="flex items-center justify-center gap-6 w-full">
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="cursor-pointer border-none font-bold text-[#1A1C1C] transition-opacity hover:opacity-85 active:scale-95 flex items-center justify-center font-serif"
                style={{
                  width: 140,
                  height: 48,
                  borderRadius: 10,
                  backgroundColor: '#F5CDDC',
                  fontSize: 16,
                }}
              >
                แก้ไขต่อ
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConfirmPublish()}
                className="cursor-pointer border-none font-bold text-white transition-opacity hover:opacity-90 active:scale-95 flex items-center justify-center gap-2 shadow-sm font-serif disabled:opacity-50"
                style={{
                  width: 140,
                  height: 48,
                  borderRadius: 10,
                  backgroundColor: '#E992B4',
                  fontSize: 16,
                }}
              >
                {isSaving === 'publish' && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                <span>เผยแพร่</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Unpublish (Published -> Draft) */}
      {showUnpublishModal && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
          onClick={() => setShowUnpublishModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            ref={modalRef}
            className="bg-white rounded-[24px] p-8 md:p-10 shadow-2xl flex flex-col items-center justify-center gap-5 relative text-center"
            style={{
              width: 560,
              maxWidth: '92vw',
              boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              className="font-bold text-[#1A1C1C] m-0 font-serif"
              style={{ fontSize: 28, lineHeight: '36px' }}
            >
              เปลี่ยนบทความเป็นฉบับร่าง ?
            </h2>
            <p className="text-[15px] text-[#6D6D6D] font-serif m-0 max-w-[420px]">
              บทความนี้จะถูกซ่อนจากหน้าเว็บไซต์สาธารณะชั่วคราวจนกว่าคุณจะกดเผยแพร่อีกครั้ง
            </p>

            <div className="flex items-center justify-center gap-4 w-full pt-2">
              <button
                type="button"
                onClick={() => setShowUnpublishModal(false)}
                className="cursor-pointer border border-[#DFDFE0] bg-white font-bold text-[#404041] hover:bg-[#F7F8F9] transition-colors flex items-center justify-center font-serif"
                style={{
                  width: 150,
                  height: 46,
                  borderRadius: 10,
                  fontSize: 15,
                }}
              >
                ยกเลิก
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConfirmUnpublish()}
                className="cursor-pointer border-none font-bold text-white transition-opacity hover:opacity-90 active:scale-95 flex items-center justify-center gap-2 shadow-sm font-serif disabled:opacity-50"
                style={{
                  width: 170,
                  height: 46,
                  borderRadius: 10,
                  backgroundColor: '#E992B4',
                  fontSize: 15,
                }}
              >
                {isSaving === 'unpublish' && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                <span>เปลี่ยนเป็นฉบับร่าง</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoadingArticle ? (
        <div
          className="w-full bg-white rounded-[16px] border border-[#DFDFE0] p-12 flex flex-col items-center justify-center gap-4 font-serif shadow-xs"
          style={{ maxWidth: 1180, minHeight: 360 }}
        >
          <Loader2 size={32} className="animate-spin text-[#DE5D8F]" />
          <p className="text-[18px] font-bold text-[#1A1C1C] m-0">
            กำลังโหลดข้อมูลบทความ...
          </p>
          <p className="text-[14px] text-[#6D6D6D] m-0">
            กำลังดึงข้อมูลล่าสุดจากระบบ
          </p>
        </div>
      ) : loadError ? (
        <div
          className="w-full bg-white rounded-[16px] border border-[#DFDFE0] p-12 flex flex-col items-center justify-center gap-4 text-center font-serif shadow-xs"
          style={{ maxWidth: 1180, minHeight: 360 }}
        >
          <h2 className="text-[26px] font-bold text-[#1A1C1C] m-0">
            {loadError.title}
          </h2>
          <p className="text-[15px] text-[#6D6D6D] m-0 max-w-[460px]">
            {loadError.detail}
          </p>
          <div className="flex items-center gap-3 pt-2 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="px-5 py-2 rounded-full bg-[#E992B4] hover:bg-[#DE5D8F] text-white font-bold text-[14px] border-none cursor-pointer transition-colors shadow-xs font-serif"
            >
              ลองใหม่อีกครั้ง
            </button>
            <button
              type="button"
              onClick={() => navigate('/aksornsara/articles')}
              className="px-5 py-2 rounded-full bg-white hover:bg-[#F7F8F9] text-[#404041] font-bold text-[14px] border border-[#DFDFE0] cursor-pointer transition-colors font-serif"
            >
              กลับไปหน้ารายการบทความ
            </button>
          </div>
        </div>
      ) : mode === 'preview' ? (
        /* ══════════════════════════════════════════════════════════════════════
            MODE: PREVIEW (Matches Frontend Article Detail Page 100%)
            ══════════════════════════════════════════════════════════════════════ */
        <div className="w-full flex flex-col gap-6" style={{ maxWidth: 1080 }}>
          {/* Header Action Bar */}
          <div className="flex items-center justify-between border-b border-[#DFDFE0] pb-4 flex-wrap gap-4 bg-white p-4 rounded-[12px] shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMode('edit')}
                className="flex items-center gap-2 cursor-pointer border-none bg-transparent font-bold text-[#DE5D8F] hover:text-[#CA5582] transition-colors p-0 font-serif"
                style={{ fontSize: 16 }}
              >
                <ArrowLeft size={18} />
                <span>กลับไปหน้าแก้ไข</span>
              </button>
              <span className="text-gray-300">|</span>
              <span className="text-gray-500 font-serif text-[14px]">
                ตัวอย่างหน้าแสดงบทความบนหน้าบ้าน (Frontend Preview)
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Open live public page (only available when article is already published) */}
              {isEditingPublished && (slug || editId) && (
                <a
                  href={getPublicArticleUrl(slug || editId || '')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 cursor-pointer bg-white transition-colors hover:bg-pink-50 active:scale-95 font-serif no-underline"
                  style={{
                    border: '1.5px solid #E992B4',
                    color: '#DE5D8F',
                    borderRadius: 9999,
                    height: 38,
                    padding: '0 18px',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                  title="เปิดหน้าบทความจริงบนเว็บไซต์"
                >
                  <ExternalLink size={15} />
                  <span>เปิดดูหน้าบ้าน</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => setMode('edit')}
                className="cursor-pointer bg-white transition-colors hover:bg-[#FCEFF4] active:scale-95 font-serif"
                style={{
                  border: '1.5px solid #DE5D8F',
                  color: '#DE5D8F',
                  borderRadius: 9999,
                  height: 38,
                  padding: '0 20px',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                แก้ไขต่อ
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  if (isEditingPublished) {
                    void handleSavePublishedChanges();
                  } else {
                    handleOpenPublishModal();
                  }
                }}
                className="flex items-center gap-1.5 cursor-pointer border-none text-white transition-opacity hover:opacity-90 active:scale-95 shadow-sm font-serif disabled:opacity-50"
                style={{
                  backgroundColor: '#E992B4',
                  borderRadius: 9999,
                  height: 38,
                  padding: '0 24px',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {isSaving === 'publish' && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                <span>
                  {isEditingPublished ? 'บันทึกการแก้ไข' : 'เผยแพร่'}
                </span>
              </button>
            </div>
          </div>

          {/* ── Main Public Article View Simulation (Matching ArticleDetailSection 100%) ── */}
          <div className="bg-white rounded-[24px] p-6 sm:p-10 md:p-14 shadow-sm border border-gray-100 flex flex-col gap-10 max-w-[1080px] mx-auto w-full">

            {/* Top Hero Poster (Showing full uncropped cover image) */}
            <div className="w-full flex justify-center">
              <div className="max-w-full rounded-[20px] overflow-hidden shadow-md border border-gray-100 bg-gray-50 flex items-center justify-center">
                {coverImage ? (
                  <img
                    src={coverImage}
                    alt={title || 'ภาพหน้าปก'}
                    className="w-auto max-w-full max-h-[600px] sm:max-h-[700px] md:max-h-[800px] h-auto object-contain block rounded-[20px]"
                  />
                ) : (
                  <div className="w-[360px] sm:w-[440px] md:w-[500px] aspect-[4/5] flex flex-col items-center justify-center gap-3 p-6 text-center text-gray-400 font-serif">
                    <UploadCloud size={48} className="text-[#DE5D8F]/60" />
                    <span className="text-[16px]">ยังไม่ได้อัปโหลดภาพหน้าปก</span>
                    <span className="text-[13px] text-gray-400">รูปภาพหน้าปกจะแสดงขนาดจริงแบบเต็มที่นี่</span>
                  </div>
                )}
              </div>
            </div>

            {/* Article Header & Meta */}
            <div className="flex flex-col gap-3 w-full border-b border-gray-100 pb-6">
              {/* Title Row with Share + Bookmark Action Buttons */}
              <div className="flex items-start justify-between gap-4 w-full">
                <h1 className="font-serif text-[26px] sm:text-[32px] md:text-[38px] font-bold leading-tight text-[#2B2B2B] flex-1 break-words m-0">
                  {title.trim() || 'ชื่อบทความของคุณจะปรากฏที่นี่'}
                </h1>

                <div className="flex items-center gap-2 shrink-0 pt-1">
                  {/* Share Button */}
                  <button
                    type="button"
                    onClick={() => showToast('จำลองการคัดลอกลิงก์แชร์')}
                    className="h-9 sm:h-10 px-3.5 rounded-[8px] bg-white border border-[#DFDFE0] text-[#DE5D8F] hover:bg-[#FCEFF4] hover:border-[#DE5D8F] flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs font-serif font-bold text-[14px]"
                  >
                    <Share2 size={18} />
                    <span className="hidden sm:inline">แชร์</span>
                  </button>

                  {/* Bookmark Button */}
                  <button
                    type="button"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-[8px] bg-[#F8C135] text-white flex items-center justify-center shrink-0 cursor-pointer border-none shadow-xs"
                    title="บันทึกบทความ"
                  >
                    <Bookmark size={20} fill="#fff" stroke="#fff" strokeWidth={2} />
                  </button>
                </div>
              </div>

              {/* Badges: Category & Read Time */}
              <div className="flex items-center gap-2.5 flex-wrap">
                {categories.filter((c) => c.checked).length > 0 ? (
                  categories
                    .filter((c) => c.checked)
                    .map((c) => (
                      <span
                        key={c.id}
                        className="font-normal text-[13px] sm:text-[14px] text-[#DE5D8F] rounded-[11px] px-3.5 py-1.5 w-fit"
                        style={{
                          backgroundColor: 'rgba(252, 239, 244, 0.85)',
                          fontFamily: "'Inter', 'Noto Sans Thai', sans-serif",
                        }}
                      >
                        {c.name}
                      </span>
                    ))
                ) : (
                  <span
                    className="font-normal text-[13px] sm:text-[14px] text-[#DE5D8F] rounded-[11px] px-3.5 py-1.5 w-fit"
                    style={{
                      backgroundColor: 'rgba(252, 239, 244, 0.85)',
                      fontFamily: "'Inter', 'Noto Sans Thai', sans-serif",
                    }}
                  >
                    {formatYearTag(year)}
                  </span>
                )}

                <span className="flex items-center gap-1.5 font-serif text-[13px] font-bold text-gray-500 bg-gray-100 rounded-[11px] px-3 py-1.5">
                  <Clock size={14} className="text-gray-400" />
                  ใช้เวลาอ่านประมาณ {Math.max(1, Math.ceil(content.replace(/<[^>]+>/g, '').length / 500))} นาที
                </span>
              </div>

              {/* Author and Published Info */}
              <div className="text-[14px] sm:text-[15px] font-serif font-bold text-[#6D6D6D] flex flex-wrap items-center gap-2 pt-1">
                <span>เขียนโดย: {author.trim() || 'ชมรมสาราณียกร'}</span>
                {proofreader.trim() && (
                  <>
                    <span>•</span>
                    <span>พิสูจน์อักษร: {proofreader}</span>
                  </>
                )}
                {illustrator.trim() && (
                  <>
                    <span>•</span>
                    <span>ภาพประกอบ: {illustrator}</span>
                  </>
                )}
                <span>|</span>
                <span className="text-[#99999A]">สาราณียกร ฉบับปี {year || '2569'}</span>
              </div>
            </div>

            {/* Article Body Text */}
            <article className="flex flex-col gap-6 w-full text-[16px] md:text-[18px] leading-[32px] text-[#2B2B2B] font-serif">
              {content && content.replace(/<[^>]+>/g, '').trim() ? (
                <div
                  className="tiptap-content flex flex-col gap-4 font-serif"
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              ) : (
                <p className="text-gray-400 italic">
                  ยังไม่ได้ใส่เนื้อหาบทความ คลิก &ldquo;แก้ไขต่อ&rdquo; เพื่อเขียนเนื้อหา
                </p>
              )}
            </article>

            {/* Footnotes preview ("เชิงอรรถ" - Research paper bottom margin style) */}
            {footnotes.length > 0 && (
              <section
                aria-label="เชิงอรรถ"
                className="flex flex-col gap-2.5 w-full pt-4"
              >
                <div className="w-40 sm:w-52 border-t border-[#99999A]/80" />
                <span className="font-serif text-[12.5px] font-bold text-[#8B8B8C] tracking-wide">
                  เชิงอรรถ
                </span>
                <ol className="m-0 pl-5 list-decimal flex flex-col gap-1.5 font-serif text-[13.5px] sm:text-[14.5px] leading-[24px] text-[#4A4A4A]">
                  {footnotes.map((note, idx) => (
                    <li key={idx} className="pl-1 break-words">
                      {note}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* References preview ("รายการอ้างอิง" - Matches Frontend) */}
            {references.length > 0 && (
              <div className="flex flex-col gap-4 w-full pt-6 border-t border-gray-200">
                <h2 className="font-serif font-bold text-[22px] sm:text-[26px] md:text-[28px] text-black m-0">
                  รายการอ้างอิง
                </h2>
                <div className="flex flex-col gap-2.5 font-serif text-[14px] sm:text-[15px] leading-[26px] text-[#4A4A4A] pl-4 border-l-2 border-[#DE5D8F]/30">
                  {references.map((ref, idx) => (
                    <p key={idx} className="break-words m-0">
                      {ref}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Tags preview */}
            {tags.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-4 border-t border-gray-100">
                <span className="text-[14px] font-bold text-gray-400 font-serif">แท็ก:</span>
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-[13px] font-serif"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* "อ่านต่อ" (Read More) Preview Section */}
            <div className="flex flex-col gap-6 w-full pt-8 border-t border-gray-200">
              <h2 className="font-serif font-bold text-[22px] sm:text-[26px] md:text-[28px] text-black m-0">
                อ่านต่อบทความอื่น ๆ
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
                {['ปี 2569', 'ปี 2568', 'ปี 2567', 'ปี 2566'].map((sampleCat, i) => (
                  <div
                    key={i}
                    className="bg-[#F7F8F9] rounded-[16px] p-3.5 flex flex-col gap-3 shadow-xs border border-gray-100"
                  >
                    <div className="w-full aspect-[16/10] rounded-[12px] bg-pink-100/40 flex items-center justify-center text-[#DE5D8F] font-serif font-bold text-[14px]">
                      ตัวอย่างบทความอื่น
                    </div>
                    <div className="flex items-center justify-between">
                      <span
                        className="font-normal text-[11px] text-[#DE5D8F] rounded-[11px] px-2.5 py-1"
                        style={{
                          backgroundColor: 'rgba(252, 239, 244, 0.85)',
                          fontFamily: "'Inter', 'Noto Sans Thai', sans-serif",
                        }}
                      >
                        {sampleCat}
                      </span>
                      <Bookmark size={14} className="text-[#F8C135]" />
                    </div>
                    <h4 className="font-serif text-[15px] font-bold text-black m-0 line-clamp-1">
                      ตัวอย่างบทความแนะนำ #{i + 1}
                    </h4>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* ══════════════════════════════════════════════════════════════════════
            MODE: EDIT
            ══════════════════════════════════════════════════════════════════════ */
        <div className="w-full flex flex-col gap-6" style={{ maxWidth: 1180 }}>
          {/* Header Row */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => navigate('/aksornsara/articles')}
                className="w-9 h-9 rounded-full bg-white border border-[#DFDFE0] flex items-center justify-center cursor-pointer hover:bg-[#FCEFF4] transition-colors"
                title="ย้อนกลับ"
              >
                <ChevronLeft size={20} color="#1A1C1C" />
              </button>
              <h1
                className="font-bold text-[#1A1C1C] m-0 font-serif"
                style={{ fontSize: 32, lineHeight: '40px' }}
              >
                {editId ? 'แก้ไขบทความ' : 'สร้างบทความใหม่'}
              </h1>
              {editId && (
                <span
                  className={`px-3 py-1 rounded-full text-[13px] font-bold font-serif ${
                    isEditingPublished
                      ? 'bg-[#EDF7E8] text-[#4C8C2B]'
                      : 'bg-[#F2F3F4] text-[#6D6D6D]'
                  }`}
                >
                  {articleStatus}
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Preview Mode */}
              <button
                id="btn-preview-mode"
                type="button"
                onClick={() => setMode('preview')}
                className="flex items-center gap-1.5 cursor-pointer bg-white transition-colors hover:bg-[#FCEFF4] active:scale-95 shadow-xs font-serif"
                style={{
                  border: '1.5px solid #DE5D8F',
                  color: '#DE5D8F',
                  borderRadius: 9999,
                  height: 38,
                  padding: '0 18px',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                <Eye size={16} color="#DE5D8F" />
                <span>Preview mode</span>
              </button>

              {isEditingPublished ? (
                <>
                  {/* Explicit Unpublish */}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setShowUnpublishModal(true)}
                    className="flex items-center gap-1.5 cursor-pointer bg-white transition-colors hover:bg-[#F7F8F9] active:scale-95 shadow-xs font-serif disabled:opacity-50"
                    style={{
                      border: '1.5px solid #DFDFE0',
                      color: '#6D6D6D',
                      borderRadius: 9999,
                      height: 38,
                      padding: '0 18px',
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {isSaving === 'unpublish' && (
                      <Loader2 size={14} className="animate-spin" />
                    )}
                    <span>เปลี่ยนเป็นฉบับร่าง</span>
                  </button>

                  {/* Save Published Changes */}
                  <button
                    id="btn-publish-open"
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSavePublishedChanges()}
                    className="flex items-center gap-1.5 cursor-pointer border-none text-white transition-opacity hover:opacity-90 active:scale-95 shadow-sm font-serif disabled:opacity-50"
                    style={{
                      backgroundColor: '#E992B4',
                      borderRadius: 9999,
                      height: 38,
                      padding: '0 24px',
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {isSaving === 'publish' && (
                      <Loader2 size={15} className="animate-spin" />
                    )}
                    <span>
                      {isSaving === 'publish'
                        ? 'กำลังบันทึก...'
                        : 'บันทึกการแก้ไข'}
                    </span>
                  </button>
                </>
              ) : (
                <>
                  {/* Save Draft */}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleSaveDraft()}
                    className="flex items-center gap-1.5 cursor-pointer bg-white transition-colors hover:bg-[#FCEFF4] active:scale-95 shadow-xs font-serif disabled:opacity-50"
                    style={{
                      border: '1.5px solid #DE5D8F',
                      color: '#DE5D8F',
                      borderRadius: 9999,
                      height: 38,
                      padding: '0 18px',
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {isSaving === 'draft' && (
                      <Loader2 size={14} className="animate-spin" />
                    )}
                    <span>
                      {isSaving === 'draft'
                        ? 'กำลังบันทึก...'
                        : 'บันทึกร่างบทความ'}
                    </span>
                  </button>

                  {/* Publish */}
                  <button
                    id="btn-publish-open"
                    type="button"
                    disabled={isBusy}
                    onClick={handleOpenPublishModal}
                    className="flex items-center gap-1.5 cursor-pointer border-none text-white transition-opacity hover:opacity-90 active:scale-95 shadow-sm font-serif disabled:opacity-50"
                    style={{
                      backgroundColor: '#E992B4',
                      borderRadius: 9999,
                      height: 38,
                      padding: '0 24px',
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {isSaving === 'publish' && (
                      <Loader2 size={15} className="animate-spin" />
                    )}
                    <span>เผยแพร่</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 2-Column Form Layout — wider left editor column (+30%+) + fixed 310px sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-6 items-start">
            {/* ── LEFT COLUMN (TipTap Rich Editor) ── */}
            <div className="min-w-0 flex flex-col gap-6">
              {/* Title Input Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-2 shadow-xs">
                <label
                  className="font-bold text-[#1A1C1C] text-[18px] font-serif"
                >
                  ชื่อบทความ *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    markDirty();
                  }}
                  placeholder="ใส่ชื่อบทความ..."
                  className="w-full px-4 py-3 rounded-[10px] border border-[#DFDFE0] outline-none text-[#1A1C1C] font-serif text-[18px] focus:border-[#DE5D8F] transition-colors"
                />
              </div>

              {/* TipTap Rich Text Editor Card */}
              <div className="flex flex-col gap-2">
                <label
                  className="font-bold text-[#1A1C1C] text-[18px] font-serif"
                >
                  เนื้อหาบทความ
                </label>
                <TiptapEditor
                  content={content}
                  onChange={(html) => {
                    setContent(html);
                    markDirty();
                  }}
                  onUploadStateChange={setIsUploadingEditorImage}
                  onUploadError={(msg) => showToast(msg, 'error')}
                />
              </div>

              {/* Cover Image Upload Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-3 shadow-xs">
                <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                  รูปภาพหน้าปก
                </h3>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/svg+xml,image/png,image/jpeg,image/gif,image/webp"
                  className="hidden"
                />

                {isUploadingCover ? (
                  <div className="border border-[#DFDFE0] bg-[#F7F8F9] rounded-[12px] p-10 flex flex-col items-center justify-center gap-3 text-center">
                    <Loader2 size={28} className="animate-spin text-[#DE5D8F]" />
                    <p className="font-bold text-[#404041] m-0 font-serif text-[15px]">
                      กำลังอัปโหลดรูปภาพหน้าปก...
                    </p>
                  </div>
                ) : coverImage ? (
                  <div className="relative rounded-[12px] overflow-hidden border border-[#DFDFE0] w-full max-h-[300px]">
                    <img
                      src={coverImage}
                      alt="Cover Preview"
                      className="w-full h-full object-cover max-h-[300px]"
                    />
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 h-8 rounded-full bg-black/60 text-white text-[12px] font-bold font-serif flex items-center justify-center cursor-pointer border-none hover:bg-black/80 transition-colors"
                      >
                        เปลี่ยนรูป
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoverImage(null);
                          markDirty();
                        }}
                        className="w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer border-none hover:bg-black/80 transition-colors"
                        title="ลบรูป"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border rounded-[12px] p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors text-center ${
                      isDragging
                        ? 'border-[#BBBBBB] bg-[#ECECEC]'
                        : 'border-[#DFDFE0] bg-[#F7F8F9] hover:bg-[#ECECEC]/70'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-[#ECECEC] flex items-center justify-center text-[#6D6D6D]">
                      <UploadCloud size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-[#404041] m-0 font-serif text-[16px]">
                        {isDragging ? 'วางรูปภาพที่นี่' : 'คลิกหรือลากรูปภาพมาวางที่นี่'}
                      </p>
                      <p className="text-[#6D6D6D] m-0 text-[13px] mt-1 font-serif">
                        PNG, JPG, WebP, GIF หรือ SVG ไม่เกิน 15MB (แนะนำ 800x800 หรือ 16:9)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footnotes (เชิงอรรถ) Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                    เชิงอรรถ (Footnotes)
                  </h3>
                  <span className="text-[13px] text-gray-400 font-serif">
                    {footnotes.length} รายการ
                  </span>
                </div>
                <p className="text-[13px] text-[#6D6D6D] m-0 font-serif">
                  ใส่เนื้อหาเพิ่มเติม คำอธิบายขยายความ หรือหมายเหตุ (จะแสดงเป็นเชิงอรรถด้านล่างสุดของบทความพร้อมเลขลำดับ)
                </p>

                {footnotes.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {footnotes.map((note, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 p-3 rounded-[8px] bg-[#FAFAFA] border border-[#DFDFE0]"
                      >
                        <span className="text-[14px] font-bold text-[#DE5D8F] pt-0.5 shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="flex-1 text-[14px] font-serif text-[#1A1C1C] break-words">
                          {note}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFootnote(idx)}
                          className="p-1 text-gray-400 hover:text-red-500 border-none bg-transparent cursor-pointer transition-colors shrink-0"
                          title="ลบรายการนี้"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={footnoteInput}
                    onChange={(e) => setFootnoteInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFootnote();
                      }
                    }}
                    placeholder="พิมพ์ข้อความเชิงอรรถ เช่น คำอธิบายเพิ่มเติม, หมายเหตุ..."
                    className="flex-1 px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[14px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                  <button
                    type="button"
                    onClick={handleAddFootnote}
                    className="px-4 py-2 rounded-[8px] bg-[#E992B4] hover:bg-[#DE5D8F] text-white border-none font-bold text-[14px] cursor-pointer font-serif transition-colors active:scale-95 shrink-0"
                  >
                    + เพิ่ม
                  </button>
                </div>
              </div>

              {/* References (รายการอ้างอิง) Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                    รายการอ้างอิง (References)
                  </h3>
                  <span className="text-[13px] text-gray-400 font-serif">
                    {references.length} รายการ
                  </span>
                </div>
                <p className="text-[13px] text-[#6D6D6D] m-0 font-serif">
                  ระบุแหล่งที่มา หนังสือ บทความ หรือเว็บไซต์อ้างอิง (จะแสดงท้ายบทความเหมือนต้นฉบับ Aksornsara)
                </p>

                {references.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {references.map((ref, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 p-3 rounded-[8px] bg-[#FAFAFA] border border-[#DFDFE0]"
                      >
                        <span className="text-[14px] font-bold text-[#DE5D8F] pt-0.5 shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="flex-1 text-[14px] font-serif text-[#1A1C1C] break-words">
                          {ref}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveReference(idx)}
                          className="p-1 text-gray-400 hover:text-red-500 border-none bg-transparent cursor-pointer transition-colors shrink-0"
                          title="ลบรายการนี้"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={referenceInput}
                    onChange={(e) => setReferenceInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddReference();
                      }
                    }}
                    placeholder="พิมพ์รายการอ้างอิง เช่น ชื่องานเขียน, สำนักพิมพ์, ลิงก์..."
                    className="flex-1 px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[14px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                  <button
                    type="button"
                    onClick={handleAddReference}
                    className="px-4 py-2 rounded-[8px] bg-[#E992B4] text-white border-none font-bold text-[14px] cursor-pointer font-serif transition-opacity hover:opacity-90 active:scale-95 shrink-0"
                  >
                    + เพิ่ม
                  </button>
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN (Sidebar Settings) ── */}
            <div className="flex flex-col gap-6">
              {/* Authorship Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-4 shadow-xs">
                <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                  ข้อมูลผู้จัดทำ
                </h3>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] text-[#6D6D6D] font-bold font-serif">
                    ผู้เขียน / นามปากกา
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => {
                      setAuthor(e.target.value);
                      markDirty();
                    }}
                    placeholder="ชื่อผู้เขียน / นามปากกา"
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[15px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] text-[#6D6D6D] font-bold font-serif">
                    พิสูจน์อักษร (ไม่บังคับ)
                  </label>
                  <input
                    type="text"
                    value={proofreader}
                    onChange={(e) => {
                      setProofreader(e.target.value);
                      markDirty();
                    }}
                    placeholder="ชื่อผู้พิสูจน์อักษร"
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[15px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] text-[#6D6D6D] font-bold font-serif">
                    ภาพประกอบ (ไม่บังคับ)
                  </label>
                  <input
                    type="text"
                    value={illustrator}
                    onChange={(e) => {
                      setIllustrator(e.target.value);
                      markDirty();
                    }}
                    placeholder="ชื่อผู้วาดภาพประกอบ"
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[15px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] text-[#6D6D6D] font-bold font-serif">
                    ฉบับปีสาราณียกร (เช่น 2569 หรือ 2026)
                  </label>
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => handleYearChange(e.target.value)}
                    placeholder="2569"
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[15px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                </div>
              </div>

              {/* Publish Settings Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-4 shadow-xs">
                <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                  การเผยแพร่
                </h3>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[14px] text-[#6D6D6D] font-bold font-serif">
                    การมองเห็น
                  </label>
                  <select
                    value={visibility}
                    onChange={(e) => {
                      setVisibility(e.target.value as 'สาธารณะ' | 'ส่วนตัว');
                      markDirty();
                    }}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[15px] font-serif outline-none focus:border-[#DE5D8F] bg-white cursor-pointer"
                  >
                    <option value="สาธารณะ">สาธารณะ</option>
                    <option value="ส่วนตัว">ส่วนตัว (เฉพาะแอดมิน)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[14px] text-[#6D6D6D] font-bold font-serif">
                    กำหนดเวลาเผยแพร่
                  </label>
                  <div className="flex items-center gap-4 text-[14px] font-serif">
                    <label className="flex items-center gap-2 cursor-pointer text-[#1A1C1C]">
                      <input
                        type="radio"
                        name="scheduleType"
                        value="immediate"
                        checked={scheduleType === 'immediate'}
                        onChange={() => {
                          setScheduleType('immediate');
                          markDirty();
                        }}
                        className="accent-[#DE5D8F] cursor-pointer"
                      />
                      <span>{isEditingPublished ? 'คงเวลาเดิม' : 'เผยแพร่ทันที'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-[#1A1C1C]">
                      <input
                        type="radio"
                        name="scheduleType"
                        value="scheduled"
                        checked={scheduleType === 'scheduled'}
                        onChange={() => {
                          setScheduleType('scheduled');
                          markDirty();
                        }}
                        className="accent-[#DE5D8F] cursor-pointer"
                      />
                      <span>ตั้งเวลาล่วงหน้า</span>
                    </label>
                  </div>

                  {scheduleType === 'scheduled' ? (
                    <div className="flex flex-col gap-1 mt-1">
                      <span className="text-[12px] text-gray-500 font-serif">ระบุวันและเวลา (หน้าบ้านจะไม่แสดงก่อนถึงเวลานี้)</span>
                      <input
                        type="datetime-local"
                        value={scheduledDateTime}
                        onChange={(e) => {
                          setScheduledDateTime(e.target.value);
                          markDirty();
                        }}
                        className="w-full px-3 py-2 rounded-[8px] border border-[#DFDFE0] text-[14px] font-serif outline-none focus:border-[#DE5D8F] bg-white cursor-pointer"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between px-3 py-2 rounded-[8px] border border-[#DFDFE0] bg-[#FAFAFA] text-[14px] text-[#404041] font-serif">
                      <span>{publishDateDisplay}</span>
                      <Calendar size={16} className="text-gray-400" />
                    </div>
                  )}
                </div>
              </div>

              {/* Categories Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-4 shadow-xs">
                <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                  หมวดหมู่ / ปี
                </h3>

                <div className="flex flex-col gap-2.5">
                  {categories.map((cat) => (
                    <label
                      key={cat.id}
                      className="flex items-center gap-2.5 cursor-pointer text-[#1A1C1C] text-[15px] font-serif"
                    >
                      <input
                        type="checkbox"
                        checked={cat.checked}
                        onChange={() => toggleCategory(cat.id)}
                        className="w-4 h-4 accent-[#DE5D8F] rounded cursor-pointer"
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>

                {showAddCatInput ? (
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="ชื่อหมวดหมู่..."
                      className="flex-1 px-3 py-1.5 rounded-[8px] border border-[#DFDFE0] text-[14px] font-serif outline-none focus:border-[#DE5D8F]"
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="px-3 py-1.5 rounded-[8px] bg-[#E992B4] text-white border-none font-bold text-[13px] cursor-pointer font-serif transition-opacity hover:opacity-90 active:scale-95"
                    >
                      เพิ่ม
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddCatInput(false)}
                      className="p-1 text-gray-400 hover:text-black border-none bg-transparent cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAddCatInput(true)}
                    className="text-[#DE5D8F] hover:text-[#CA5582] text-[14px] font-bold text-left border-none bg-transparent cursor-pointer p-0 font-serif"
                  >
                    + เพิ่มหมวดหมู่ใหม่
                  </button>
                )}
              </div>

              {/* Tags Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-4 shadow-xs">
                <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                  แท็ก (Tags)
                </h3>

                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCEFF4] text-[#DE5D8F] font-bold text-[13px] font-serif"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="border-none bg-transparent text-[#DE5D8F] hover:text-[#CA5582] cursor-pointer p-0 flex items-center"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="พิมพ์แท็กแล้วกด Enter..."
                    className="flex-1 px-3 py-1.5 rounded-[8px] border border-[#DFDFE0] text-[14px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-1.5 rounded-[8px] bg-[#E992B4] text-white border-none font-bold text-[13px] cursor-pointer font-serif transition-opacity hover:opacity-90 active:scale-95"
                  >
                    เพิ่ม
                  </button>
                </div>
              </div>

              {/* SEO Settings Card */}
              <div className="bg-white rounded-[16px] border border-[#DFDFE0] p-6 flex flex-col gap-3 shadow-xs">
                <h3 className="font-bold text-[#1A1C1C] m-0 text-[18px] font-serif">
                  การตั้งค่า URL & SEO
                </h3>

                <div className="flex flex-col gap-1">
                  <label className="text-[13px] text-[#6D6D6D] font-bold font-serif">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      markDirty();
                    }}
                    placeholder="ปล่อยว่างเพื่อสร้างอัตโนมัติจากชื่อบทความ"
                    className="w-full px-3 py-1.5 rounded-[8px] border border-[#DFDFE0] text-[14px] font-serif outline-none focus:border-[#DE5D8F]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[13px] text-[#6D6D6D] font-bold font-serif">
                      คำอธิบายสั้น (Meta Description)
                    </label>
                    <span
                      className={`text-[11px] font-mono ${metaDesc.length > 160 ? 'text-red-500 font-bold' : 'text-[#8B8B8C]'
                        }`}
                    >
                      {metaDesc.length}/160 ตัวอักษร
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={metaDesc}
                    onChange={(e) => {
                      setMetaDesc(e.target.value);
                      markDirty();
                    }}
                    maxLength={160}
                    placeholder="เขียนสรุปเนื้อหาบทความสั้นๆ ไม่เกิน 160 ตัวอักษร..."
                    className={`w-full px-3 py-1.5 rounded-[8px] border text-[14px] font-serif outline-none resize-none transition-colors ${metaDesc.length > 160
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-[#DFDFE0] focus:border-[#DE5D8F]'
                      }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AksornsaraLayout>
  );
}

export default CreateArticlePage;
