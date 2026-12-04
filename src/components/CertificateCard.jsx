import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Award, Maximize2, Trophy } from "lucide-react";

export default function CertificateCard({ item, onPreview }) {
  const [failedSrc, setFailedSrc] = useState("");

  const imageSrc =
    item.certificateImage ||
    (/\.(png|jpe?g|webp|avif)$/i.test(item.proofLink || "")
      ? item.proofLink
      : "");

  const showImage = Boolean(imageSrc) && failedSrc !== imageSrc;

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="achievement-card certificate-card"
    >
      <div className="certificate-media">
        {showImage ? (
          <button
            type="button"
            className="certificate-preview-btn"
            onClick={() => onPreview({ ...item, imageSrc })}
            aria-label={`Preview ${item.title} certificate`}
          >
            <img
              src={imageSrc}
              alt={`${item.title} certificate`}
              className="certificate-image"
              loading="lazy"
              decoding="async"
              onError={() => setFailedSrc(imageSrc)}
            />
            <span className="certificate-zoom-pill">
              <Maximize2 size={13} aria-hidden="true" />
              <span>Preview</span>
            </span>
          </button>
        ) : (
          <div className="certificate-placeholder" aria-hidden="true">
            <div className="certificate-placeholder-top">
              <span className="certificate-placeholder-badge">
                <Award size={19} />
              </span>
              <span className="certificate-placeholder-num">{item.number}</span>
            </div>
            <div className="certificate-placeholder-copy">
              <span className="certificate-placeholder-org">
                {item.org}
                {item.date ? ` · ${item.date}` : ""}
              </span>
              <strong className="certificate-placeholder-title">
                {item.title}
              </strong>
            </div>
            <div className="certificate-placeholder-line" />
          </div>
        )}
      </div>

      <div className="certificate-body">
        <div className="achievement-top">
          <span>{item.number}</span>
          <Trophy size={18} aria-hidden="true" />
        </div>

        <small>
          {item.org}
          {item.date ? ` · ${item.date}` : ""}
        </small>

        <h3>{item.title}</h3>
        <p>{item.description}</p>

        <div className="achievement-footer">
          <span className="achievement-kicker">{item.kicker}</span>
          {(showImage || item.proofLink) && (
            <div className="certificate-actions">
              {showImage && (
                <button
                  type="button"
                  className="achievement-proof-btn"
                  onClick={() => onPreview({ ...item, imageSrc })}
                >
                  <Maximize2 size={13} aria-hidden="true" />
                  <span>Preview</span>
                </button>
              )}
              {item.proofLink && (
                <a
                  className="achievement-proof-btn"
                  href={item.proofLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{item.proofLabel || "View Proof"}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
