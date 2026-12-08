
import { useEffect, useRef, useState } from 'react';
import { resumeService } from '../../services/resumeService';

const MAX_SIZE = 5 * 1024 * 1024;

export function ResumeUploadPage() {
  const [file, setFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  async function loadResumes() {
    try {
      setLoading(true);
      const data = await resumeService.getResumes();
      setResumes(data.resumes || []);
    } catch (err) {
      setError(err.message || 'Unable to load resumes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  function handleFileChange(event) {
    const selected = event.target.files?.[0];

    setError('');
    setMessage('');
    setFile(null);

    if (!selected) return;

    const extension = selected.name.split('.').pop().toLowerCase();

    if (!['pdf', 'docx'].includes(extension)) {
      setError('Only PDF and DOCX files are supported.');
      event.target.value = '';
      return;
    }

    if (selected.size > MAX_SIZE) {
      setError('File size must not exceed 5 MB.');
      event.target.value = '';
      return;
    }

    if (selected.size === 0) {
      setError('The selected file is empty.');
      event.target.value = '';
      return;
    }

    setFile(selected);
  }

  async function handleUpload() {
    if (!file) {
      setError('Please select a PDF or DOCX resume first.');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setMessage('');

      await resumeService.uploadResume(file);

      setMessage('Resume uploaded and text extracted successfully!');
      setFile(null);

      if (inputRef.current) {
        inputRef.current.value = '';
      }

      await loadResumes();
    } catch (err) {
      setError(err.message || 'Resume upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(resume) {
    try {
      setError('');

      const blob = await resumeService.downloadResume(resume.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = resume.original_filename || 'resume';
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Unable to download resume.');
    }
  }

  async function handleDelete(resume) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${resume.original_filename}?`
    );

    if (!confirmed) return;

    try {
      setError('');
      await resumeService.deleteResume(resume.id);
      setMessage('Resume deleted successfully.');
      await loadResumes();
    } catch (err) {
      setError(err.message || 'Unable to delete resume.');
    }
  }

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB';
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  const styles = {
    page: {
      padding: '28px',
      color: 'var(--text-primary, #f5f5f5)',
      maxWidth: '1050px',
      margin: '0 auto',
    },
    card: {
      background: 'var(--surface, #172b49)',
      border: '1px solid rgba(255,255,255,0.10)',
      borderRadius: '14px',
      padding: '24px',
      marginTop: '22px',
    },
    button: {
      border: 0,
      borderRadius: '8px',
      padding: '11px 18px',
      cursor: 'pointer',
      fontWeight: 600,
      color: '#fff',
      background: 'linear-gradient(90deg,#8b5cf6,#06b6d4)',
    },
    secondaryButton: {
      border: '1px solid rgba(255,255,255,0.2)',
      borderRadius: '8px',
      padding: '9px 13px',
      cursor: 'pointer',
      color: '#fff',
      background: 'transparent',
    },
  };

  return (
    <main style={styles.page}>
      <h1>Resume Upload & Parsing</h1>
      <p style={{ color: '#aab7cc' }}>
        Upload your resume for secure storage and automatic text extraction.
      </p>

      <section style={styles.card}>
        <h2>Upload your resume</h2>
        <p style={{ color: '#aab7cc' }}>
          Supported formats: PDF and DOCX. Maximum size: 5 MB.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileChange}
          style={{ display: 'block', margin: '20px 0' }}
        />

        {file && (
          <p>
            Selected: <strong>{file.name}</strong>
            {' '}({formatSize(file.size)})
          </p>
        )}

        <button
          type="button"
          style={styles.button}
          onClick={handleUpload}
          disabled={!file || uploading}
        >
          {uploading ? 'Uploading...' : 'Upload Resume'}
        </button>

        {message && (
          <p role="status" style={{ color: '#34d399', marginTop: '15px' }}>
            {message}
          </p>
        )}

        {error && (
          <p role="alert" style={{ color: '#f87171', marginTop: '15px' }}>
            {error}
          </p>
        )}
      </section>

      <section style={styles.card}>
        <h2>My Uploaded Resumes</h2>

        {loading ? (
          <p>Loading resumes...</p>
        ) : resumes.length === 0 ? (
          <p style={{ color: '#aab7cc' }}>
            You haven't uploaded any resumes yet.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th align="left">Filename</th>
                  <th align="left">Format</th>
                  <th align="left">Size</th>
                  <th align="left">Status</th>
                  <th align="left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {resumes.map((resume) => (
                  <tr key={resume.id}>
                    <td style={{ padding: '14px 8px' }}>
                      {resume.original_filename}
                      {resume.is_primary ? ' ★' : ''}
                    </td>

                    <td>{resume.file_format?.toUpperCase()}</td>
                    <td>{formatSize(resume.file_size_bytes)}</td>
                    <td>{resume.extraction_status}</td>

                    <td style={{ padding: '10px 4px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          style={styles.secondaryButton}
                          onClick={() => handleDownload(resume)}
                        >
                          Download
                        </button>

                        <button
                          style={{
                            ...styles.secondaryButton,
                            color: '#f87171',
                          }}
                          onClick={() => handleDelete(resume)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default ResumeUploadPage;
