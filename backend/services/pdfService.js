const puppeteer = require('puppeteer');

class PDFService {
  /**
   * Generates a PDF from an HTML template
   * @param {string} htmlContent - The HTML with inline CSS
   * @returns {Promise<Buffer>} - The generated PDF as a buffer
   */
  async generatePDF(htmlContent) {
    let browser;
    try {
      console.log('[Puppeteer] Launching browser...');
      // Flags optimized for restricted environments and to prevent crashes
      browser = await puppeteer.launch({
        headless: "new",
        args: [
          '--no-sandbox', 
          '--disable-setuid-sandbox', 
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--disable-software-rasterizer',
          '--no-zygote'
        ]
      });
      const page = await browser.newPage();
      
      console.log('[Puppeteer] Setting HTML content...');
      // Set content and wait for it to load
      await page.setContent(htmlContent, { waitUntil: 'networkidle0', timeout: 30000 });
      
      console.log('[Puppeteer] Generating PDF buffer...');
      // Generate PDF with specific settings for resumes
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '10mm',
          right: '10mm',
          bottom: '10mm',
          left: '10mm'
        }
      });

      return pdfBuffer;
    } catch (error) {
      console.error('❌ Puppeteer/PDF Generation Failed:', error.message);
      console.error('STACK:', error.stack);
      throw new Error(`PDF Engine Error: ${error.message}`);
    } finally {
      if (browser) {
        await browser.close();
        console.log('[Puppeteer] Browser closed.');
      }
    }
  }

  /**
   * HTML Template for a 10/10 ATS-friendly resume
   */
  getResumeTemplate(data) {
    const { header, summary, experience, education, skills, projects, certifications, achievements } = data;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Resume - ${header.name}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #1a202c;
            line-height: 1.4;
            padding: 40px;
            background-color: white;
            font-size: 10pt;
        }

        header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 1.5px solid #2d3748;
            padding-bottom: 10px;
        }

        h1 {
            font-size: 22pt;
            font-weight: 700;
            color: #1a202c;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
        }

        .contact-info {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 8px;
            font-size: 9pt;
            color: #4a5568;
        }

        .contact-info span:not(:last-child)::after {
            content: "•";
            margin-left: 8px;
            color: #cbd5e0;
        }

        section {
            margin-bottom: 18px;
        }

        h2 {
            font-size: 12pt;
            font-weight: 700;
            color: #2d3748;
            text-transform: uppercase;
            border-bottom: 1px solid #edf2f7;
            margin-bottom: 8px;
            padding-bottom: 2px;
            letter-spacing: 0.5px;
        }

        .summary {
            font-size: 10pt;
            text-align: justify;
            margin-bottom: 5px;
        }

        .item {
            margin-bottom: 10px;
        }

        .item-header {
            display: flex;
            justify-content: space-between;
            font-weight: 700;
            color: #1a202c;
            font-size: 10.5pt;
        }

        .item-subheader {
            display: flex;
            justify-content: space-between;
            font-style: italic;
            color: #4a5568;
            margin-bottom: 3px;
            font-size: 9.5pt;
        }

        ul {
            list-style-type: none;
            margin-left: 0;
        }

        li {
            margin-bottom: 2px;
            font-size: 9.5pt;
            position: relative;
            padding-left: 15px;
        }

        li::before {
            content: "•";
            position: absolute;
            left: 0;
            color: #2d3748;
        }

        .skills-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 5px;
        }

        .skill-category {
            font-size: 9.5pt;
        }

        .skill-category strong {
            color: #2d3748;
        }

        @media print {
            body { padding: 0; margin: 0; }
        }
    </style>
</head>
<body>
    <header>
        <h1>${header.name}</h1>
        <div class="contact-info">
            <span>${header.email}</span>
            ${header.phone ? `<span>${header.phone}</span>` : ''}
            <span>${header.location}</span>
            ${header.linkedin ? `<span>${header.linkedin}</span>` : ''}
            ${header.github ? `<span>${header.github}</span>` : ''}
        </div>
    </header>

    <section>
        <h2>Professional Summary</h2>
        <div class="summary">${summary}</div>
    </section>

    <section>
        <h2>Work Experience</h2>
        ${experience.map(exp => `
            <div class="item">
                <div class="item-header">
                    <span>${exp.company}</span>
                    <span>${exp.duration}</span>
                </div>
                <div class="item-subheader">
                    <span>${exp.role}</span>
                    <span>${exp.location || ''}</span>
                </div>
                <ul>
                    ${exp.achievements.map(ach => `<li>${ach}</li>`).join('')}
                </ul>
            </div>
        `).join('')}
    </section>

    <section>
        <h2>Technical Skills</h2>
        <div class="skills-grid">
            ${Object.entries(skills).map(([category, skillList]) => `
                <div class="skill-category">
                    <strong>${category}:</strong> ${Array.isArray(skillList) ? skillList.join(', ') : skillList}
                </div>
            `).join('')}
        </div>
    </section>

    <section>
        <h2>Education</h2>
        ${education.map(edu => `
            <div class="item" style="margin-bottom: 5px;">
                <div class="item-header">
                    <span>${edu.institution}</span>
                    <span>${edu.year}</span>
                </div>
                <div class="item-subheader" style="margin-bottom: 0;">
                    <span>${edu.degree}</span>
                </div>
            </div>
        `).join('')}
    </section>

    ${projects && projects.length > 0 ? `
    <section>
        <h2>Selected Projects</h2>
        ${projects.map(proj => `
            <div class="item">
                <div class="item-header">
                    <span>${proj.title}</span>
                </div>
                <ul>
                    ${proj.details.map(d => `<li>${d}</li>`).join('')}
                </ul>
            </div>
        `).join('')}
    </section>
    ` : ''}

    ${certifications && certifications.length > 0 ? `
    <section>
        <h2>Certifications</h2>
        <ul>
            ${certifications.map(cert => `<li>${cert}</li>`).join('')}
        </ul>
    </section>
    ` : ''}

    ${achievements && achievements.length > 0 ? `
    <section>
        <h2>Honors & Awards</h2>
        <ul>
            ${achievements.map(ach => `<li>${ach}</li>`).join('')}
        </ul>
    </section>
    ` : ''}
</body>
</html>
    `;
  }
}

module.exports = new PDFService();
