export function digits(tel: string) {
  return tel.replace(/\D/g, "");
}

export function telHref(tel: string) {
  return `tel:${tel}`;
}

export function publicPageContext() {
  const url = `${window.location.origin}${window.location.pathname}`;
  const heading = window.location.pathname.startsWith("/holidays/")
    ? document.querySelector("h1")?.textContent?.trim()
    : undefined;
  return { url, title: heading || undefined };
}

export function whatsappMessage(context: { title?: string; url: string }) {
  if (context.title)
    return `Hello, I would like to ask about ${context.title}. ${context.url}`;
  return `Hello, I would like help planning a trip with Americco Holidays. ${context.url}`;
}

export function whatsappHref(
  tel: string,
  context: { title?: string; url: string },
) {
  return `https://wa.me/${digits(tel)}?text=${encodeURIComponent(whatsappMessage(context))}`;
}

export function openExternal(href: string) {
  const link = document.createElement("a");
  link.href = href;
  link.target = href.startsWith("tel:") ? "_self" : "_blank";
  link.rel = "noopener noreferrer";
  link.click();
}
