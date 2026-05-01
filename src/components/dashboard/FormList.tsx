import { FormConfig } from '../../types';
import { api } from '../../api';
import { Edit2, BarChart2, Trash2, Code, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface FormListProps {
  forms: FormConfig[];
  onEdit: (form: FormConfig) => void;
  onViewAnalytics: (form: FormConfig) => void;
  onRefresh: () => void;
}

export function FormList({ forms, onEdit, onViewAnalytics, onRefresh }: FormListProps) {
  const [copyingId, setCopyingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this form?')) {
      try {
        await api.deleteForm(id);
        toast.success('Form deleted');
        onRefresh();
      } catch (err) {
        toast.error('Failed to delete form');
      }
    }
  };

  const copyEmbedCode = (id: string) => {
    const code = `<script src="${window.location.origin}/widget.js" data-form-id="${id}" defer></script>`;
    navigator.clipboard.writeText(code);
    setCopyingId(id);
    toast.success('Embed code copied to clipboard!');
    setTimeout(() => setCopyingId(null), 2000);
  };

  if (forms.length === 0) {
    return (
      <div className="bg-bg border-4 border-dashed border-border-subtle rounded-3xl p-20 text-center flex flex-col items-center">
        <div className="w-20 h-20 bg-surface rounded-3xl flex items-center justify-center border border-border-subtle shadow-sm mb-6">
          <Code className="w-10 h-10 text-text-muted opacity-20" />
        </div>
        <h3 className="text-xl font-black text-text-main mb-2">No widgets found</h3>
        <p className="text-text-muted font-medium mb-8 max-w-xs">Create your first form to start collecting feedback and insights from your users.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {forms.map((form) => (
        <div key={form.id} className="card-minimal border-none shadow-sm flex flex-col p-6 group">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <h3 className="font-bold text-text-main text-lg mb-1 leading-tight">{form.title}</h3>
              <p className="text-xs text-text-muted font-medium line-clamp-2 leading-relaxed opacity-80">{form.description || 'Quick feedback widget'}</p>
            </div>
            <div className="flex bg-bg rounded-lg border border-border-subtle p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => onEdit(form)}
                className="p-2 text-text-muted hover:text-brand-primary rounded-md transition-all"
                title="Edit Configuration"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => handleDelete(form.id)}
                className="p-2 text-text-muted hover:text-red-500 rounded-md transition-all"
                title="Remove"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-6 pt-6 flex items-center justify-between border-t border-border-subtle/50">
            <div className="flex gap-2">
              <button 
                onClick={() => onViewAnalytics(form)}
                className="btn-minimal px-3 py-1.5 text-xs bg-bg text-text-main border border-border-subtle hover:bg-accent-soft hover:text-brand-primary"
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Analytics</span>
              </button>
              <button 
                onClick={() => copyEmbedCode(form.id)}
                className="btn-minimal px-3 py-1.5 text-xs bg-brand-primary/5 text-brand-primary hover:bg-brand-primary hover:text-white"
              >
                {copyingId === form.id ? <Check className="w-3.5 h-3.5" /> : <Code className="w-3.5 h-3.5" />}
                <span>{copyingId === form.id ? 'Copied' : 'Embed'}</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
