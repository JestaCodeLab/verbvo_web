/** Examples that match the SDK and API as they are today. */
export function codeSamples(baseUrl: string, lang = "fr", key = "YOUR_API_KEY") {
  return [
    {
      label: "JavaScript",
      code: `// Server code only: it uses your secret key.
import { Verbvo } from "@jestadigital/verbvo-sdk";

const verbvo = new Verbvo({
  apiKey: process.env.VERBVO_KEY,
  baseUrl: "${baseUrl}",
});

await verbvo.translate("Add to cart", "${lang}");
await verbvo.translateMany(["Shop", "About us"], "${lang}");`,
    },
    {
      label: "REST",
      code: `curl ${baseUrl}/v1/translate \\
  -H "Authorization: Bearer ${key}" \\
  -H "Content-Type: application/json" \\
  -d '{"to": "${lang}", "content": ["Add to cart"]}'`,
    },
  ];
}
