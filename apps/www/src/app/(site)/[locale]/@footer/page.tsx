import { getLocale } from "next-intl/server";
import project from "../../../../../../../project.json" with { type: "json" };

const Footer = async () => {
	const years = new Intl.NumberFormat(await getLocale(), {
		useGrouping: false,
	});
	return (
		<footer className="bg-uswds-gray-80 p-4 border-t border-uswds-gray-70">
			<span>
				<bdi dir="ltr">
					© {years.format(2024)}–{years.format(new Date().getUTCFullYear())}
				</bdi>{" "}
				• {project.title}
			</span>
		</footer>
	);
};
export default Footer;
