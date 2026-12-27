const MAPPED_DOTTED_RE = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i;
const MAPPED_HEX_RE = /^::ffff:([\da-f]{1,4}):([\da-f]{1,4})$/i;
function normalizeIP(address) {
	if (!address || !address.startsWith("::")) return address;
	const dotted = MAPPED_DOTTED_RE.exec(address);
	if (dotted) return dotted[1];
	const hex = MAPPED_HEX_RE.exec(address);
	if (hex) {
		const high = Number.parseInt(hex[1], 16);
		const low = Number.parseInt(hex[2], 16);
		return `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`;
	}
	return address;
}
export { normalizeIP };
