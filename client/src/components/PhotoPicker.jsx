import { useEffect, useState } from 'react';
import { addPhotos, MAX_PHOTOS, PHOTO_TYPES } from '../utils/photos.js';
import { FormField } from './FormField.jsx';

export function PhotoPicker({ photos, error, onChange }) {
  function handleSelect(event) {
    const result = addPhotos(photos, event.target.files);
    // Otherwise the browser would ignore choosing the same file again.
    event.target.value = '';
    onChange(result.photos, result.error);
  }

  const handleRemove = (index) => onChange(photos.filter((_, position) => position !== index), '');

  return (
    <>
      <FormField
        label="Photos"
        hint={`${photos.length} of ${MAX_PHOTOS} added. JPEG, PNG or WebP, up to 5 MB each.`}
        error={error}
      >
        {(field) => (
          <input
            {...field}
            type="file"
            multiple
            accept={PHOTO_TYPES.join(',')}
            onChange={handleSelect}
          />
        )}
      </FormField>
      {photos.length > 0 && (
        <ul className="previews" aria-label="Photos to upload">
          {photos.map((file, index) => (
            <PhotoPreview key={index} file={file} onRemove={() => handleRemove(index)} />
          ))}
        </ul>
      )}
    </>
  );
}

function PhotoPreview({ file, onRemove }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    // Frees the memory when the photo is removed or the page is left.
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <li>
      {url && <img src={url} alt={file.name} />}
      <button
        type="button"
        className="button button-small"
        aria-label={`Remove ${file.name}`}
        onClick={onRemove}
      >
        Remove
      </button>
    </li>
  );
}
