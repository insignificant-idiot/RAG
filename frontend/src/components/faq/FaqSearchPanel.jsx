import { useEffect, useState } from "react";

import Card from "../ui/Card";
import Input from "../ui/Input";
import Spinner from "../ui/Spinner";

import { searchFaqs } from "../../api/faq.api";

export default function FaqSearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setResults([]);
      setSearched(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const data = await searchFaqs(trimmed);

        setResults(Array.isArray(data) ? data : []);
        setSearched(true);
      } catch {
        setResults([]);
        setSearched(true);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <Card className="h-full">
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-(--color-foreground)">
            FAQ Search
          </h2>

          <p className="mt-1 text-sm text-foreground-muted">
            Search frequently asked questions.
          </p>
        </div>

        <Input
          placeholder="Search FAQs..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {loading && <Spinner label="Searching FAQs..." />}

        {!loading && searched && results.length === 0 && (
          <div className="border border-(--color-border) p-4">
            <p className="text-sm text-foreground-muted">No FAQs found.</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-3">
            {results.map((faq) => (
              <div key={faq.id} className="border border-(--color-border) p-4">
                <div className="mb-2 flex items-center justify-between gap-4">
                  <h3 className="font-medium text-(--color-foreground)">
                    {faq.question}
                  </h3>

                  <span className="text-xs text-foreground-muted">
                    {faq.category}
                  </span>
                </div>

                <p className="text-sm text-foreground-muted whitespace-pre-wrap">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
