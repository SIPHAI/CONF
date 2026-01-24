const translations = {
  en: {
    title: "Title (optional)",
    story: "Story (optional)",
    placeholderStory: "Tell your story… keep it respectful.",
    hashtag: "Hashtag (optional)",
    name: "Name (optional)",
    gender: "Gender (optional)",
    submit: "Submit to review",
    note: "Your confession goes to the admin queue. It appears in the feed only after approval."
  },
  kh: {
    title: "ចំណងជើង (បន្ថែម)",
    story: "រឿង (បន្ថែម)",
    placeholderStory: "ប្រាប់រឿងរបស់អ្នក... សូមគោរពគ្នា។",
    hashtag: "Hashtag (បន្ថែម)",
    name: "ឈ្មោះ (បន្ថែម)",
    gender: "ភេទ (បន្ថែម)",
    submit: "ដាក់ស្នើសម្រាប់ពិនិត្យ",
    note: "ការសាររបស់អ្នកនឹងទៅក្នុងកิวរបស់អ្នកគ្រប់គ្រង។ វានឹងបង្ហាញនៅក្នុង Feed បន្ទាប់ពីទទួលបានការអនុម័ត។"
  }
};
const translatePage = (lang) => {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.innerText = translations[lang][key];

    // Placeholder translation
    if (el.placeholder) {
      el.placeholder = translations[lang][key];
    }
  });
};

// Load language from localStorage
const savedLang = localStorage.getItem("lang") || "en";
translatePage(savedLang);

// Language switch buttons
document.getElementById("lang-en").addEventListener("click", () => {
  localStorage.setItem("lang", "en");
  translatePage("en");
});

document.getElementById("lang-kh").addEventListener("click", () => {
  localStorage.setItem("lang", "kh");
  translatePage("kh");
});
