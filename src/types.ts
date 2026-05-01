export type FieldType = 'text' | 'dropdown' | 'checkbox' | 'rating' | 'nps' | 'textarea';

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[]; // For dropdown
}

export interface FormConfig {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  appearance: {
    primaryColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
    position: 'bottom-right' | 'bottom-left' | 'inline';
    buttonLabel: string;
    thankYouMessage: string;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface Submission {
  id: string;
  formId: string;
  data: Record<string, any>;
  submittedAt: string;
}
