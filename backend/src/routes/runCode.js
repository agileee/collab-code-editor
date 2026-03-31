const express = require("express");
const axios = require("axios");

const router = express.Router();

router.post("/", async (req, res) => {

  try {

    const { code, language } = req.body;

    const languageMap = {
      javascript: 63,
      python: 71,
      cpp: 54,
      java: 62
    };

    const response = await axios.post(
      "http://localhost:2358/submissions?wait=true",
      {
        language_id: languageMap[language],
        source_code: code,
        stdin: ""
      }
    );

    const data = response.data;

    let output = "";

    if (data.stdout) output = data.stdout;
    else if (data.stderr) output = data.stderr;
    else if (data.compile_output) output = data.compile_output;
    else if (data.message) output = data.message;

    res.json({ output });

  } catch (err) {

    console.log(err.response?.data || err.message);

    res.status(500).json({
      output: "Execution error"
    });

  }

});

module.exports = router;