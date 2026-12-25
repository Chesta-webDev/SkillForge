
const { chromium } = require("playwright");
const QRCode = require("qrcode");

const User = require("../models/User");
const Journey = require("../models/Journey");
const FinalAssessment = require("../models/FinalAssessment");
const SkillPassport = require("../models/SkillPassport");

const downloadCertificate = async (req, res) => {
  let browser;

  try {
    const userId = req.user._id;

    const passport = await SkillPassport.findOne({
      userId,
      status: "ACTIVE",
    }).sort({ issuedAt: -1 });

    if (!passport) {
      return res.status(404).json({
        success: false,
        message: "Active Skill Passport not found.",
      });
    }

    const journey = await Journey.findOne({
      _id: passport.journeyId,
      userId,
      status: "completed",
    });

    if (!journey || !journey.completedAt) {
      return res.status(403).json({
        success: false,
        message: "Completed learning journey not found.",
      });
    }

    const finalAssessment = await FinalAssessment.findOne({
      userId,
      journeyId: journey._id,
      status: "completed",
    });

    if (!finalAssessment) {
      return res.status(403).json({
        success: false,
        message: "Completed Final Assessment not found.",
      });
    }

    const user = await User.findById(userId).select("name");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const frontendUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");

    const verificationUrl =
      `${frontendUrl}/passport/verify/${encodeURIComponent(
        passport.passportId
      )}`;

    const qrCode = await QRCode.toDataURL(verificationUrl, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: "H",
    });

    const escapeHtml = (value) =>
      String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]);

    const completionDate = new Date(
      journey.completedAt
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    browser = await chromium.launch({
      headless: true,
      args: ["--disable-dev-shm-usage"],
    });

    const page = await browser.newPage({
      viewport: { width: 1123, height: 794 },
    });

    await page.setContent(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          @page {
            size: A4 landscape;
            margin: 0;
          }

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            font-family: Arial, sans-serif;
            background: #f4f7fb;
            color: #172554;
          }

          .certificate {
            width: 297mm;
            height: 210mm;
            padding: 15mm;
            background: white;
            border: 9px solid #172554;
            outline: 2px solid #c59b42;
            outline-offset: -17px;
            position: relative;
            text-align: center;
          }

          .brand {
            color: #172554;
            font-size: 27px;
            font-weight: 800;
            letter-spacing: 3px;
          }

          .subtitle {
            color: #b48a36;
            letter-spacing: 5px;
            font-size: 12px;
            margin-top: 5px;
          }

          h1 {
            font-family: Georgia, serif;
            font-size: 43px;
            margin: 25px 0 10px;
          }

          .intro {
            color: #64748b;
            font-size: 16px;
          }

          .name {
            font-family: Georgia, serif;
            font-size: 36px;
            color: #b48a36;
            margin: 18px 0;
            border-bottom: 1px solid #d6b66f;
            display: inline-block;
            padding: 0 35px 8px;
          }

          .description {
            font-size: 15px;
            color: #475569;
            line-height: 1.7;
          }

          .skill {
            font-size: 25px;
            font-weight: bold;
            color: #172554;
          }

          .details {
            display: flex;
            justify-content: center;
            gap: 55px;
            margin-top: 22px;
          }

          .detail strong {
            display: block;
            font-size: 19px;
            margin-top: 6px;
          }

          .detail span {
            color: #64748b;
            font-size: 11px;
            text-transform: uppercase;
          }

          .footer {
            position: absolute;
            bottom: 18mm;
            left: 20mm;
            right: 20mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .certificate-id {
            font-size: 10px;
            color: #64748b;
            text-align: left;
          }

          .qr {
            width: 90px;
            height: 90px;
          }

          .qr-label {
            font-size: 9px;
            color: #64748b;
          }

          .signature {
            text-align: right;
            font-size: 12px;
            color: #172554;
          }

          .signature strong {
            display: block;
            border-top: 1px solid #172554;
            padding-top: 6px;
          }

          .disclaimer {
            position: absolute;
            bottom: 8mm;
            left: 0;
            right: 0;
            font-size: 9px;
            color: #94a3b8;
          }
        </style>
      </head>

      <body>
        <main class="certificate">
          <div class="brand">SKILLFORGE</div>
          <div class="subtitle">LEARN • PRACTICE • PROVE</div>

          <h1>Certificate of Completion</h1>

          <p class="intro">
            This certificate is proudly presented to
          </p>

          <div class="name">${escapeHtml(user.name)}</div>

          <p class="description">
            for successfully completing the
          </p>

          <div class="skill">${escapeHtml(journey.skill)}</div>

          <p class="description">
            learning journey and Final Assessment on SkillForge.
          </p>

          <div class="details">
            <div class="detail">
              <span>Journey Duration</span>
              <strong>${journey.duration} Days</strong>
            </div>

            <div class="detail">
              <span>Final Assessment Score</span>
              <strong>${finalAssessment.score}%</strong>
            </div>

            <div class="detail">
              <span>Completion Date</span>
              <strong>${completionDate}</strong>
            </div>
          </div>

          <div class="footer">
            <div class="certificate-id">
              <strong>Certificate ID</strong><br />
              ${escapeHtml(passport.passportId)}
            </div>

            <div>
              <img class="qr" src="${qrCode}" />
              <div class="qr-label">SCAN TO VERIFY</div>
            </div>

            <div class="signature">
              <strong>SkillForge</strong>
              Platform Issued Certificate
            </div>
          </div>

          <div class="disclaimer">
            Platform-issued learning completion record.
            Not an external accreditation.
          </div>
        </main>
      </body>
      </html>
    `);

    const pdf = await page.pdf({
      format: "A4",
      landscape: true,
      printBackground: true,
      preferCSSPageSize: true,
    });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="SkillForge-Certificate.pdf"',
      "Content-Length": pdf.length,
    });

    return res.send(pdf);
  } catch (error) {
    console.error("Certificate generation error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Certificate generate nahi ho paya.",
      });
    }
  } finally {
    if (browser) {
      await browser.close().catch((error) => {
        console.error("Certificate browser close error:", error);
      });
    }
  }
};

module.exports = { downloadCertificate };
