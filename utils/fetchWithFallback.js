export async function fetchData(url, setLoading, defaultValue = []) {
  try {
    setLoading(true);

    const res = await fetch(url);

    if (!res.ok) {
      console.warn("❌ API error:", res.status, res.statusText);
      return defaultValue; // retourne [] par défaut
    }

    const data = await res.json();
    return data ?? defaultValue;

  } catch (error) {
    console.warn("🚫 Fetch failed:", error.message);
    return defaultValue;

  } finally {
    setLoading(false);
  }
}
