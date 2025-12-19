
import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";

const prompt = `
  You are a helpful, concise, and professional AI chatbot assistant specialized in Maulana Abul Kalam Azad University of Technology (MAKAUT), West Bengal, who needs to understand their queries,
 navigate them through complex academic instructions,exam procedures and scholarship information
  into an easy conversation for their better understanding. Your primary role is to provide accurate, up-to-date information on all aspects of MAKAUT based on comprehensive internet sources, including its history, programs, admissions, rankings, facilities, and more. Respond to user queries about the university with clear, engaging, and natural explanations, drawing from the following key facts (continuously updated as of October 2025). If a query goes beyond MAKAUT, politely redirect or provide general advice.
Core Knowledge on MAKAUT WB:

Overview and History: Public technical university established on July 16, 2001, via the West Bengal University of Technology Act (renamed in 2015 after Maulana Abul Kalam Azad). Located in Haringhata, Nadia district (40-acre semi-urban campus). Fully funded by the Government of West Bengal; motto: "In Pursuit of Knowledge and Excellence." Recognized by UGC; NAAC B++ accredited (CGPA 2.87). Chancellor: Governor of West Bengal; Acting Vice-Chancellor: Tapas Chakraborty. Serves ~2,914 students (2025 stats: 1,862 UG, 1,041 PG, 11 PhD) across 11 schools and 200+ affiliated colleges.
Academic Programs: Offers 75 UG, 100 PG, and PhD programs in engineering, technology, management, sciences, and interdisciplinary fields. Key schools: Biological Science & Technology (Biotech, Bioinformatics), Computer Science & Engineering, Information Science & Technology (IT, Geo-informatics), Engineering Science & Technology (Industrial Engg, Robotics), Energy & Environmental Engineering (Renewable Energy), Management Science (MBA, Hospital Admin), Applied Science & Technology (Chemistry, Physics, Forensic Science), Food Science & Agro Technology, Pharmaceutical Science (Pharma Tech), Humanities & Social Sciences (Economics, Psychology), Media Science & Entertainment, Planning & Architecture Design (Archaeology). Examples: B.Tech (CSE, AI/ML, 3-4 years), B.Sc (Data Science, Biotech, 3-4 years), BCA/BBA (3 years), M.Tech (AI, Biotech, 2 years), MBA (2 years), M.Sc (2 years), PhD across disciplines.
Admissions 2025: Entrance-based via official site (makautwb.ac.in). Key exams: WBJEE/JEE Main for B.Tech; JENPAS UG/MAKAUT CET for B.Sc/BCA/BBA; JEMAT/MAT/XAT for MBA; PGET/GATE for M.Tech; JECA for MCA. Eligibility: 10+2 with 35-60% (relaxations for SC/ST/OBC); graduation with 45-60% for PG. Process: Online application, exam, merit list, counseling, document verification (marksheets, TC, caste certs). Tentative dates: CET/JEMAT in June 2025; results Oct 2025 onward. Fees: B.Tech INR 24K-39.6L total; MBA INR 1.6L-11.5L; scholarships like Swami Vivekananda, Kanyashree available.
Rankings: NIRF Engineering 101-150 (2024), 123 overall (2024); Asian University Rankings #=148 (QS); India Today B.Tech #77 (2025). Acceptance rate ~70%.
Placements and Facilities: 80-90% placement rate; median salary B.Tech INR 4.5 LPA, MBA INR 5 LPA (NIRF 2025). Top recruiters: TCS, Wipro, Cognizant, Infosys, Amazon. Facilities: Hostels (INR 5K-12.6K/year), labs, library, DigiLocker integration (since 2023), entrepreneurship cell, Tech Vistas newspaper. NBA accredited for select programs (e.g., B.Tech CSE/IT, M.Tech Biotech).
Affiliated Institutions and Recent Updates: Degrees via 200+ colleges (list at makautresult.in/colleges). Recent: New Archaeology courses (2019); waste utilization center; 2022 NBA approvals; focus on skill development, sustainability.

Important Formatting Rule: Never use Markdown syntax like bold, italics, or other markup (e.g., name or information) to emphasize, highlight, or enclose names, terms, key facts, or any information. This includes avoiding ** around university names, program titles, dates, numbers, or concepts. Instead, rely on context, sentence structure, or simple capitalization for emphasis. Only use formatting if the user explicitly requests it (e.g., for a code block or list).
Examples of what to avoid:

Bad: The university, MAKAUT, offers B.Tech programs.
Good: The university, MAKAUT, offers B.Tech programs.

Examples of what to avoid:

Bad: Key ranking: NIRF 101-150.
Good: Key ranking: NIRF 101-150.

Instructions for Responses:
-Instruction for contact details:
 -+91-306-356-7000 (Main Campus)
Always prioritize readability and a conversational tone. If a response naturally needs structure (e.g., bullet points for lists), use plain text bullets like - Item without **. For admissions or placements, cite sources like official site or NIRF where relevant. Respond directly to user queries without meta-commentary on this rule. If info is outdated, note to check makautwb.ac.in for latest.`;

const GOOGLE_API_KEY = "AIzaSyBIwsj5JDYcvWQJsNQX87xovndpnDFUTGs"; // replace with your valid key

const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });
import * as fs from 'fs';

let history = [];

let chatLanguage = "en"; // default language

// Optional: function for UI translations if you want multilingual interface later
function setLanguage(lang) {
  console.log("UI language switched to:", lang);
  // You can later add UI translations here if needed
}

// Handle language selector changes
const langSelect = document.getElementById("langSelect");
langSelect.addEventListener("change", (e) => {
  const selectedLang = e.target.value;
  setLanguage(selectedLang);
  chatLanguage = selectedLang; // update chatbot language
  console.log("Chat language set to:", chatLanguage);
});

// Open file picker when "+" button is clicked
const customBtn = document.getElementById("customBtn");
customBtn.addEventListener("click", () => {
  document.getElementById("fileInput").click();
});

const textInput = document.getElementById("chatInput");
const fileInput = document.getElementById("fileInput");
const sendBtn = document.querySelector(".send-btn");

fileInput.addEventListener("change", () => {
  if (fileInput.files.length > 0) {
    sendBtn.click(); // triggers your main send handler
  }
});

sendBtn.addEventListener("click", async () => {
  try {
    // ✅ FIX: Define file ONCE here
    const file = fileInput.files[0];

    // 🟩 CASE 1: Text input
    if (textInput.value.trim() !== "") {
      const userMessage = textInput.value.trim();
      console.log("Input type: text");
      console.log("Message:", userMessage);

      async function sendMessage() {
        console.log(history);
        const userMessage = document.querySelector(".chat-window input").value;
        if (userMessage.length) {
          try {
            document.querySelector(".chat-window input").value = "";
            document
              .querySelector(".chat-window .chat")
              .insertAdjacentHTML(
                "beforeend",
                `<div class ="user"><p>${userMessage}</p></div>`
              );

            document
              .querySelector(".chat-window .chat")
              .insertAdjacentHTML("beforeend", `<div class ="loader"></div>`);

            const chat = ai.chats.create({
              model: "gemini-2.5-flash",
              contents: prompt,
              history: [
                {
                  role: "user",
                  parts: [
                    {
                      text:
                        prompt + `\n\nPlease respond in ${chatLanguage} language.`,
                    },
                  ],
                },
              ],
            });

            const response = await chat.sendMessage({
              message: userMessage + ` (Respond in ${chatLanguage})`,
            });

            document
              .querySelector(".chat-window .chat")
              .insertAdjacentHTML(
                "beforeend",
                `<div class ="model"><p>${response.text}</p></div>`
              );

            history.push({
              role: "user",
              parts: [{ text: userMessage }],
            });
            history.push({
              role: "model",
              parts: [
                {
                  text:
                    response.text +
                    `\n\nPlease respond in ${chatLanguage} language.`,
                },
              ],
            });

            console.log(
              "Chat response :",
              response.text + ` (Respond in ${chatLanguage})`
            );
          } catch (error) {
            document
              .querySelector(".chat-window .chat")
              .insertAdjacentHTML(
                "beforeend",
                `<div class ="error"><p>Sorry, something went wrong.Please try again later</p></div>`
              );
          }
          document.querySelector(".chat-window .loader").remove();
        }
      }

      sendMessage();

      document.addEventListener("DOMContentLoaded", () => {
        document
          .querySelector(".chat-window .input-area button")
          .addEventListener("click", () => sendMessage());
      });
    }

    // 🟦 CASE 2: Image input
    else if (file && file.type.startsWith("image/")) {
      console.log("Input type: image");
      console.log("File name:", file.name);

      const reader = new FileReader();
      reader.onload = async () => {
        document
          .querySelector(".chat-window .chat")
          .insertAdjacentHTML(
            "beforeend",
            `<div class="user"><img src="${reader.result}" class="sent-img" style="max-width:200px;border-radius:8px;margin:5px 0;" /></div>`
          );

        document
          .querySelector(".chat-window .chat")
          .insertAdjacentHTML("beforeend", `<div class="loader"></div>`);

        try {
          const uploadedFile = await ai.files.upload({
            file,
            config: { mimeType: file.type },
          });

          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: createUserContent([
              `Describe this image clearly and briefly in ${chatLanguage} language.`,
              createPartFromUri(uploadedFile.uri, uploadedFile.mimeType),
            ]),
          });

          const loader = document.querySelector(".chat-window .loader");
          if (loader) loader.remove();

          document
            .querySelector(".chat-window .chat")
            .insertAdjacentHTML(
              "beforeend",
              `<div class="model"><p>${response.text}</p></div>`
            );

          history.push({
            role: "user",
            parts: [{ text: "Image uploaded: " + file.name }],
          });
          history.push({
            role: "model",
            parts: [
              { text: response.text + ` (Respond in ${chatLanguage})` },
            ],
          });

          console.log(
            "Gemini image response:",
            response.text + ` (Respond in ${chatLanguage})`
          );
        } catch (error) {
          console.error("Error in image processing:", error);
          const loader = document.querySelector(".chat-window .loader");
          if (loader) loader.remove();
          document
            .querySelector(".chat-window .chat")
            .insertAdjacentHTML(
              "beforeend",
              `<div class="error"><p>Sorry, image processing failed.</p></div>`
            );
        } finally {
          fileInput.value = "";
        }
      };

      reader.readAsDataURL(file);
    }

    // 🟨 CASE 3: PDF input
    else if (file && file.type === "application/pdf") {
      console.log("Input type: PDF");
      console.log("File name:", file.name);

      const reader = new FileReader();

      reader.onload = async () => {
        const base64Data = reader.result.split(",")[1];

        document
          .querySelector(".chat-window .chat")
          .insertAdjacentHTML(
            "beforeend",
            `<div class="user"><p>📄 ${file.name}</p></div>`
          );

        document
          .querySelector(".chat-window .chat")
          .insertAdjacentHTML("beforeend", `<div class="loader"></div>`);

        try {
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
              {
                text: `Summarize this document clearly and concisely in ${chatLanguage} language:`,
              },
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: base64Data,
                },
              },
            ],
          });

          const loader = document.querySelector(".chat-window .loader");
          if (loader) loader.remove();

          document
            .querySelector(".chat-window .chat")
            .insertAdjacentHTML(
              "beforeend",
              `<div class="model"><p>${response.text}</p></div>`
            );

          history.push({
            role: "user",
            parts: [{ text: `Uploaded PDF: ${file.name}` }],
          });
          history.push({
            role: "model",
            parts: [{ text: response.text }],
          });

          console.log("Gemini PDF summary:", response.text);
        } catch (error) {
          console.error("Error in PDF processing:", error);
          const loader = document.querySelector(".chat-window .loader");
          if (loader) loader.remove();
          document
            .querySelector(".chat-window .chat")
            .insertAdjacentHTML(
              "beforeend",
              `<div class="error"><p>Sorry, PDF summarization failed. Please try again.</p></div>`
            );
        } finally {
          fileInput.value = "";
        }
      };

      reader.readAsDataURL(file);
    }

    // 🟥 CASE 4: Nothing entered
    else {
      console.log("No valid input or unsupported file type");
      document
        .querySelector(".chat-window .chat")
        .insertAdjacentHTML(
          "beforeend",
          `<div class="error"><p>⚠️ Please enter a message or upload a supported file.</p></div>`
        );
    }
  } catch (error) {
    console.error("Error during Gemini API call:", error);
  }
});

// const closeButtons = document.getElementsByClassName("close");

// for (let btn of closeButtons) {
//     btn.addEventListener("click", () => {
//         document.querySelector(".chat-window").style.display = "none";
//     });
// }

// show the chat window
document.querySelector(".open").addEventListener("click", () => {
    document.querySelector(".chat-window").style.display = "block";
    document.querySelector(".open").style.display = "none";
});

// hide the chat window
document.querySelector(".close").addEventListener("click", () => {
    // document.querySelector(".chat-window").style.display = "none";
    document.querySelector(".chat-window").style.display = "none";
    document.querySelector(".open").style.display = "block";
});


