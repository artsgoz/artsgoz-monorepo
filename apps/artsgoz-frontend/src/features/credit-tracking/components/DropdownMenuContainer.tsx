import { useTranslation } from 'react-i18next';
import { SelectDropdown } from '@artsgoz/design-system';

interface DropdownMenuContainerProps {
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
  id?: string;
  width?: number | string;
}

export function DropdownMenuContainer({
  label,
  value,
  options,
  placeholder,
  onChange,
  id,
  width,
}: DropdownMenuContainerProps) {
  const { t, i18n } = useTranslation('credit_tracking');
  const isEn = i18n.language?.startsWith('en');

  const translateOption = (opt: string) =>
    opt === 'curriculums.cur2566'
      ? t(opt, {
          defaultValue: isEn
            ? 'Curriculum 2023 (B.A.)'
            : 'หลักสูตรปรับปรุง พ.ศ. 2566',
        })
      : t(opt);

  return (
    <SelectDropdown
      id={id}
      label={label}
      value={value}
      placeholder={t(placeholder)}
      placeholderValue={placeholder}
      width={width}
      options={options
        .filter((opt) => opt !== placeholder)
        .map((opt) => ({ value: opt, label: translateOption(opt) }))}
      onChange={onChange}
    />
  );
}
