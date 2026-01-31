import React from "react";

export default function AttachmentModal({ url, onClose }) {
  const isImage = /\.(jpg|jpeg|png|gif)$/i.test(url);
  const isPdf = /\.pdf$/i.test(url);

  return (
    <div className="modal-overlay">
      <div className="modal large">
        <h3>Attachment Preview</h3>
        <div className="attachment-preview">
          {isImage && <img src={url} alt="Attachment Preview" />}
          {isPdf && <iframe src={url} title="PDF Preview" width="100%" height="400px"></iframe>}
          {!isImage && !isPdf && (
            <p>
              Preview not available. <a href={url} target="_blank" rel="noreferrer">Download</a>
            </p>
          )}
        </div>
        <div className="modal-actions">
          <button className="btn ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
