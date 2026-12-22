import { Link, type Href } from "expo-router";
import { Text } from "react-native";

type AuthFooterLinkProps = {
  question: string;
  linkText: string;
  href: Href;
};

export function AuthFooterLink({ question, linkText, href }: AuthFooterLinkProps) {
  return (
    <Text className="text-sm text-muted">
      {question}{" "}
      <Link href={href} replace className="font-semibold text-primary">
        {linkText}
      </Link>
    </Text>
  );
}
