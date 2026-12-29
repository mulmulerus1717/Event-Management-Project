import { useEffect, useMemo, useRef, useState } from 'react';
import { createEvent, getCategories } from '../api/portalApi.js';
import { FormField } from '../components/FormField.jsx';
import { ErrorMessage, SuccessMessage } from '../components/Messages.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { PhotoPicker } from '../components/PhotoPicker.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { flattenCategories } from '../utils/categories.js';
import { browserTimezone, formatPublishTime, getTimezones } from '../utils/time.js';

const EMPTY_FORM = {
  title: '',
  description: '',
  categoryId: '',
  publishAt: '',
  timezone: browserTimezone,
};

export function CreateEventPage() {
  const categories = useLoad(getCategories);
  const timezones = useMemo(getTimezones, []);
  const formRef = useRef(null);
  const [values, setValues] = useState(EMPTY_FORM);
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  // After a failed save, take keyboard users straight to the first wrong field.
  useEffect(() => {
    if (formError) formRef.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [formError]);

  /** Props that connect one input to the form state. */
  const bind = (name) => ({
    value: values[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  function handlePhotosChange(nextPhotos, photoError) {
    setPhotos(nextPhotos);
    setErrors({ ...errors, photos: photoError });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError(null);
    setSuccess('');

    const form = new FormData();
    for (const [name, value] of Object.entries(values)) form.append(name, value);
    for (const photo of photos) form.append('photos', photo);

    try {
      const { data } = await createEvent(form);
      setSuccess(describeResult(data));
      setValues({ ...EMPTY_FORM, timezone: values.timezone });
      setPhotos([]);
    } catch (error) {
      setErrors(error.errors ?? {});
      setFormError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Create event" />
      <div className="page-body medium">
        {categories.error && <ErrorMessage error={categories.error} onRetry={categories.reload} />}
        <form ref={formRef} className="panel" onSubmit={handleSubmit}>
          <FormField label="Title" error={errors.title}>
            {(field) => <input {...field} {...bind('title')} maxLength={150} required />}
          </FormField>
          <FormField label="Description" error={errors.description}>
            {(field) => (
              <textarea {...field} {...bind('description')} rows={4} maxLength={5000} required />
            )}
          </FormField>
          <FormField label="Category" error={errors.categoryId}>
            {(field) => (
              <select {...field} {...bind('categoryId')} required>
                <option value="">{categories.loading ? 'Loading…' : 'Choose a category'}</option>
                {flattenCategories(categories.response?.data ?? []).map(({ id, path }) => (
                  <option key={id} value={id}>
                    {path}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <div className="field-row">
            <FormField
              label="Publish time"
              hint={`Local time in ${values.timezone}. A past time publishes immediately.`}
              error={errors.publishAt}
            >
              {(field) => <input {...field} {...bind('publishAt')} type="datetime-local" required />}
            </FormField>
            <FormField label="Time zone" error={errors.timezone}>
              {(field) => (
                <select {...field} {...bind('timezone')}>
                  {timezones.map((zone) => (
                    <option key={zone}>{zone}</option>
                  ))}
                </select>
              )}
            </FormField>
          </div>
          <PhotoPicker photos={photos} error={errors.photos} onChange={handlePhotosChange} />
          <ErrorMessage error={formError} />
          <SuccessMessage text={success} onChange={setSuccess} />
          <button className="button button-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Create event'}
          </button>
        </form>
      </div>
    </>
  );
}

function describeResult(event) {
  return event.status === 'published'
    ? 'Event published. It is visible now.'
    : `Event scheduled. It will appear on ${formatPublishTime(event)}.`;
}
