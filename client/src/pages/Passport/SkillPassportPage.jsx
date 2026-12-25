import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import SkillPassport from "../../components/passport/SkillPassport";
import "./SkillPassportPage.css";
import API_BASE from "../../config/api.js";

const API_URL = `${API_BASE}/api/passport`;

const SkillPassportPage = () => {
  const navigate = useNavigate();
  const { passportId } = useParams();

  const [passport, setPassport] = useState(null);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [downloading, setDownloading] = useState(false);
const [downloadError, setDownloadError] = useState("");
  const token = localStorage.getItem("skillforgeToken");
const handleDownloadCertificate = async () => {
  try {
    setDownloading(true);
    setDownloadError("");

    const response = await axios.get(`${API_URL}/certificate`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      responseType: "blob",
    });

    const pdfBlob = new Blob([response.data], {
      type: "application/pdf",
    });

    const downloadUrl = window.URL.createObjectURL(pdfBlob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = "SkillForge-Certificate.pdf";

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(downloadUrl);
  } catch (err) {
    setDownloadError(
      "Certificate download nahi ho paya. Please try again."
    );
  } finally {
    setDownloading(false);
  }
};
  useEffect(() => {
    let cancelled = false;

    const fetchPassport = async () => {
      try {
        setLoading(true);
        setError("");

        if (passportId) {
          const response = await axios.get(
            `${API_URL}/verify/${encodeURIComponent(passportId)}`
          );

          if (!cancelled) {
            setVerification(response.data.passport);
          }

          return;
        }

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!cancelled) {
          setPassport(response.data.passport);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Skill Passport load nahi ho paya. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchPassport();

    return () => {
      cancelled = true;
    };
  }, [passportId, token, navigate]);

  return (
    <main className="passport-page">
      <div className="passport-page-topbar">
        <button
          type="button"
          className="passport-back-btn"
          onClick={() => navigate(passportId ? "/" : "/dashboard")}
        >
          ? {passportId ? "Home" : "Dashboard"}
        </button>

        <span className="passport-brand">SkillForge</span>
      </div>

      {loading ? (
        <div className="passport-page-status">
          <div className="passport-loader" />
          <p>Loading Skill Passport...</p>
        </div>
      ) : error ? (
        <div className="passport-page-status passport-page-error">
          <h2>
            {passportId ? "Verification Unsuccessful" : "Passport Unavailable"}
          </h2>
          <p>{error}</p>
          {passportId && (
            <p>
              This passport may not exist, may have been revoked, or may no
              longer meet verification requirements.
            </p>
          )}
          <button
            type="button"
            className="passport-retry-btn"
            onClick={() => navigate(passportId ? "/" : "/dashboard")}
          >
            {passportId ? "Go to Home" : "Go to Dashboard"}
          </button>
        </div>
      ) : verification ? (
        <SkillPassport verification={verification} />
     ) : passport ? (
  <>
    <div className="certificate-download-section">
      <button
        type="button"
        className="certificate-download-btn"
        onClick={handleDownloadCertificate}
        disabled={downloading}
      >
        {downloading
          ? "Generating Certificate..."
          : "Download Certificate"}
      </button>

      {downloadError && (
        <p className="certificate-download-error">
          {downloadError}
        </p>
      )}

      
    </div>

    <SkillPassport passport={passport} />
  </>
) : null}
    </main>
  );
};

export default SkillPassportPage;

