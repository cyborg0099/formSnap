import { useState } from 'react';
import { FormConfig, FormField, FieldType } from '../../types';
import { api } from '../../api';
import { Plus, X, GripVertical, ChevronLeft, Save, Sparkles, Wand2, Star, BarChart2, CheckSquare, Type, AlignLeft } from 'lucide-react';
import { toast } from 'sonner';
import { motion, Reorder } from 'framer-motion';

interface FormBuilderProps {
  initialForm: FormConfig | null;
  onSave: () => void;
  onCancel: () => void;
}

const DEFAULT_CONFIG: Partial<FormConfig> = {
  title: 'Give us your feedback',
  description: 'We would love to hear your thoughts.',
  fields: [
    { id: '1', type: 'rating', label: 'How would you rate our platform?', required: true },
    { id: '2', type: 'textarea', label: 'Any additional comments?', placeholder: 'Tell us more...', required: false }
  ],
  appearance: {
    primaryColor: '#0ea5e9',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
    fontFamily: 'Inter',
    position: 'bottom-right',
    buttonLabel: 'Send Feedback',
    thankYouMessage: 'Thank you for your feedback!'
  }
};

export function FormBuilder({ initialForm, onSave, onCancel }: FormBuilderProps) {
  const [form, setForm] = useState<FormConfig>((initialForm || DEFAULT_CONFIG) as FormConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'style' | 'logic'>('config');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

  const addField = (type: FieldType) => {
    const newField: FormField = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      label: `New ${type} field`,
      required: false,
      placeholder: type === 'text' || type === 'textarea' ? 'Type here...' : undefined,
      options: type === 'dropdown' ? ['Option 1', 'Option 2'] : undefined
    };
    setForm({ ...form, fields: [...form.fields, newField] });
  };

  const removeField = (id: string) => {
    setForm({ ...form, fields: form.fields.filter(f => f.id !== id) });
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    setForm({
      ...form,
      fields: form.fields.map(f => f.id === id ? { ...f, ...updates } : f)
    });
  };

  const handleSave = async () => {
    if (!form.title) return toast.error('Please enter a title');
    setIsSaving(true);
    try {
      if (form.id) {
        await api.updateForm(form.id, form);
        toast.success('Form updated');
      } else {
        await api.createForm(form);
        toast.success('Form created');
      }
      onSave();
    } catch (err) {
      toast.error('Failed to save form');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <button onClick={onCancel} className="flex items-center text-text-muted hover:text-text-main transition-colors text-sm font-semibold mb-1">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Dashboard
          </button>
          <h2 className="text-2xl font-bold">Form Builder</h2>
        </div>

        {/* Mobile View Toggle */}
        <div className="flex lg:hidden bg-bg border border-border-subtle p-1 rounded-xl w-full md:w-auto">
          <button 
            onClick={() => setViewMode('edit')}
            className={`flex-1 px-6 py-2 text-xs font-bold rounded-lg transition-all ${viewMode === 'edit' ? 'bg-surface shadow-sm text-text-main' : 'text-text-muted'}`}
          >
            Edit Config
          </button>
          <button 
            onClick={() => setViewMode('preview')}
            className={`flex-1 px-6 py-2 text-xs font-bold rounded-lg transition-all ${viewMode === 'preview' ? 'bg-surface shadow-sm text-text-main' : 'text-text-muted'}`}
          >
            Live Preview
          </button>
        </div>

        <div className="flex space-x-3 w-full md:w-auto justify-end">
          <button 
            onClick={handleSave} 
            disabled={isSaving}
            className="btn-minimal shadow-lg shadow-brand-primary/20"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 flex-1 overflow-hidden pb-4">
        {/* Left Col: Config */}
        <div className={`${viewMode === 'edit' ? 'flex' : 'hidden'} lg:flex lg:col-span-4 flex-col space-y-8 overflow-y-auto pr-4 scrollbar-thin`}>
          <div className="tab-group flex bg-bg border border-border-subtle p-1 rounded-xl gap-1">
            <button 
              onClick={() => setActiveTab('config')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'config' ? 'bg-surface shadow-sm text-text-main' : 'text-text-muted hover:bg-surface/50'}`}
            >
              Fields
            </button>
            <button 
              onClick={() => setActiveTab('style')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'style' ? 'bg-surface shadow-sm text-text-main' : 'text-text-muted hover:bg-surface/50'}`}
            >
              Design
            </button>
            <button 
              onClick={() => setActiveTab('logic')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'logic' ? 'bg-surface shadow-sm text-text-main' : 'text-text-muted hover:bg-surface/50'}`}
            >
              Logic
            </button>
          </div>

          {activeTab === 'config' && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              {/* General */}
              <section className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-text-muted opacity-50">General Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wide">Form Title</label>
                    <input 
                      value={form.title} 
                      onChange={e => setForm({ ...form, title: e.target.value })}
                      className="input-minimal" 
                      placeholder="e.g. Rate your experience"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wide">Description</label>
                    <textarea 
                      value={form.description} 
                      onChange={e => setForm({ ...form, description: e.target.value })}
                      className="input-minimal h-20 resize-none"
                      placeholder="Helpful context for users..."
                    />
                  </div>
                </div>
              </section>

              {/* Fields */}
              <section className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black uppercase tracking-widest text-text-muted opacity-50">Active Fields</h3>
                  <div className="flex gap-1">
                    {(['text', 'rating', 'nps', 'checkbox'] as FieldType[]).map(type => (
                      <button 
                        key={type} 
                        onClick={() => addField(type)} 
                        className="p-1.5 bg-bg border border-border-subtle rounded-lg text-xs hover:bg-accent-soft transition-colors"
                        title={`Add ${type}`}
                      >
                        {type === 'rating' ? <Star className="w-3.5 h-3.5" /> : type === 'nps' ? <BarChart2 className="w-3.5 h-3.5" /> : type === 'checkbox' ? <CheckSquare className="w-3.5 h-3.5" /> : <Type className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Reorder.Group axis="y" values={form.fields} onReorder={(fields) => setForm({ ...form, fields })}>
                    {form.fields.map((field) => (
                      <Reorder.Item key={field.id} value={field} className="group p-3 bg-surface rounded-xl border border-border-subtle hover:border-brand-primary transition-colors cursor-move mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-bg rounded-lg text-text-muted group-hover:text-brand-primary transition-all">
                            {field.type === 'rating' ? <Star className="w-5 h-5" /> : field.type === 'nps' ? <BarChart2 className="w-5 h-5" /> : field.type === 'textarea' ? <AlignLeft className="w-5 h-5" /> : <Type className="w-5 h-5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <input 
                              value={field.label} 
                              onChange={e => updateField(field.id, { label: e.target.value })}
                              className="w-full text-sm font-bold bg-transparent outline-none focus:text-brand-primary"
                            />
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-tighter opacity-60 leading-none mt-0.5">{field.type}</p>
                          </div>
                          <button onClick={() => removeField(field.id)} className="p-2 text-text-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'style' && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              {/* Appearance */}
              <section className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-text-muted opacity-50">Visual Branding</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wide">Brand Color</label>
                    <div className="flex gap-2">
                      <input 
                        type="color" 
                        value={form.appearance.primaryColor}
                        onChange={e => setForm({ ...form, appearance: { ...form.appearance, primaryColor: e.target.value } })}
                        className="w-10 h-10 rounded-lg cursor-pointer border-border-subtle border p-1"
                      />
                      <input 
                        value={form.appearance.primaryColor}
                        onChange={e => setForm({ ...form, appearance: { ...form.appearance, primaryColor: e.target.value } })}
                        className="flex-1 input-minimal font-mono uppercase text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wide">Btn Label</label>
                    <input 
                      value={form.appearance.buttonLabel}
                      onChange={e => setForm({ ...form, appearance: { ...form.appearance, buttonLabel: e.target.value } })}
                      className="input-minimal text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wide">Font Family</label>
                    <select 
                      value={form.appearance.fontFamily}
                      onChange={e => setForm({ ...form, appearance: { ...form.appearance, fontFamily: e.target.value } })}
                      className="input-minimal text-xs pr-8"
                    >
                      <option value="Inter, sans-serif">Inter (Modern)</option>
                      <option value="'JetBrains Mono', monospace">JetBrains (Technical)</option>
                      <option value="'Playfair Display', serif">Playfair (Elegant)</option>
                      <option value="system-ui, sans-serif">Standard</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wide">Widget Position</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['bottom-right', 'bottom-left', 'inline'] as const).map(pos => (
                        <button
                          key={pos}
                          onClick={() => setForm({ ...form, appearance: { ...form.appearance, position: pos } })}
                          className={`py-2 text-[10px] font-black uppercase tracking-widest border rounded-xl transition-all ${
                            form.appearance.position === pos ? 'bg-brand-primary text-white border-brand-primary' : 'bg-bg text-text-muted border-border-subtle'
                          }`}
                        >
                          {pos.replace('bottom-', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-text-main mb-1.5 uppercase tracking-wide">Success Message</label>
                    <input 
                      value={form.appearance.thankYouMessage}
                      onChange={e => setForm({ ...form, appearance: { ...form.appearance, thankYouMessage: e.target.value } })}
                      className="input-minimal text-xs"
                    />
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'logic' && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <section className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-text-muted opacity-50">Automation</h3>
                <div className="card-minimal border-none p-6 space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between opacity-50">
                      <div>
                        <h4 className="text-sm font-bold text-text-main">Slack Notifications</h4>
                        <p className="text-[10px] text-text-muted font-medium">Send responses to a channel</p>
                      </div>
                      <div className="w-10 h-5 bg-border-subtle rounded-full relative px-1 flex items-center">
                         <div className="absolute left-1 w-3.5 h-3.5 bg-white rounded-full shadow-sm"></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-bg border border-border-subtle rounded-2xl">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Webhooks</p>
                      <span className="text-[8px] font-black bg-text-main text-surface px-2 py-0.5 rounded-full">UPGRADE</span>
                    </div>
                    <div className="flex gap-2">
                      <input className="input-minimal text-[10px] flex-1 bg-surface border-dashed" placeholder="https://your-api.com/webhook" disabled />
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </div>

        {/* Right Col: Preview */}
        <div className={`${viewMode === 'preview' ? 'flex' : 'hidden'} lg:flex lg:col-span-8 bg-border-subtle/30 rounded-2xl md:rounded-3xl p-4 md:p-10 flex flex-col border border-border-subtle relative overflow-y-auto pr-2 scrollbar-thin`}>
          <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-brand-primary/0 via-brand-primary/20 to-brand-primary/0"></div>
          
          <div className="mb-6 md:mb-8 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] opacity-40">Live Design Preview</p>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-border-subtle"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-border-subtle"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-border-subtle"></div>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-start relative bg-surface/50 border border-surface rounded-2xl shadow-inner min-h-150 py-12" 
               style={{ backgroundImage: 'radial-gradient(#E2E8F0 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
             
             {/* SIMULATED SAAS WEBSITE CONTENT */}
             <div className="absolute inset-0 p-8 md:p-12 pointer-events-none opacity-5 md:opacity-10">
                <div className="w-full h-8 bg-text-main rounded-md mb-4"></div>
                <div className="w-3/4 h-8 bg-text-main rounded-md mb-8"></div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="h-32 bg-text-main rounded-xl"></div>
                  <div className="h-32 bg-text-main rounded-xl"></div>
                  <div className="h-32 bg-text-main rounded-xl"></div>
                </div>
             </div>

             <div className="w-full max-w-sm bg-surface rounded-3xl shadow-2xl border border-border-subtle overflow-hidden z-10 transition-transform origin-top"
                  style={{ fontFamily: form.appearance.fontFamily }}>
                <div className="p-8 pb-6" style={{ background: `linear-gradient(to bottom right, ${form.appearance.primaryColor}15, white)` }}>
                  <div className="w-10 h-1 bg-brand-primary rounded-full mb-6" style={{ backgroundColor: form.appearance.primaryColor }}></div>
                  <h5 className="font-bold text-xl mb-1">{form.title}</h5>
                  <p className="text-xs text-text-muted font-medium opacity-70 leading-relaxed">{form.description}</p>
                </div>
                <div className="p-8 pt-2 space-y-6">
                  {form.fields.map(field => (
                    <div key={field.id} className="space-y-2">
                      <label className="text-xs font-extrabold text-text-main/70 uppercase tracking-wide">{field.label}{field.required && '*'}</label>
                      {field.type === 'text' && (
                        <input className="w-full text-sm px-4 py-3 rounded-xl border border-border-subtle bg-bg/50 disabled:opacity-50" placeholder={field.placeholder} disabled />
                      )}
                      {field.type === 'textarea' && (
                        <textarea className="w-full text-sm px-4 py-3 rounded-xl border border-border-subtle bg-bg/50 h-24 resize-none disabled:opacity-50" placeholder={field.placeholder} disabled />
                      )}
                      {field.type === 'rating' && (
                        <div className="flex gap-2">
                           {[1,2,3,4,5].map(i => (
                             <div key={i} className="w-10 h-10 rounded-xl border border-border-subtle bg-bg/30 flex items-center justify-center text-text-muted/20">
                               <Star className="w-5 h-5" />
                             </div>
                           ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <button className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest text-white shadow-xl shadow-brand-primary/20 transition-all hover:scale-[1.02] active:scale-95" style={{ backgroundColor: form.appearance.primaryColor }}>
                    {form.appearance.buttonLabel}
                  </button>
                </div>
             </div>

             {/* TRIGGER PREVIEW */}
             {form.appearance.position !== 'inline' && (
               <div className={`absolute ${form.appearance.position === 'bottom-right' ? 'bottom-8 right-8' : 'bottom-8 left-8'} w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center text-white cursor-help`} style={{ backgroundColor: form.appearance.primaryColor }}>
                 <Wand2 className="w-7 h-7" />
                 <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-surface animate-ping"></div>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
