import { View } from "react-native";
import Svg, { G, Circle, Path, Rect, Text as SvgText } from "react-native-svg";
import { Wallet, KeyRound } from "lucide-react-native";
import { green, ink, lime, Txt, white } from "./ui";

export function MoneyArt() {
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", top: 0, right: 0 }}
    >
      <Svg width={166} height={166} viewBox="0 0 166 166">
        {[90, 102, 114, 126, 138, 150].map((r) => (
          <Circle
            key={r}
            cx={152}
            cy={15}
            r={r}
            fill="none"
            stroke={white}
            opacity={0.11}
          />
        ))}
        <G stroke={ink} strokeWidth={2} strokeLinejoin="round">
          <Rect
            x={74}
            y={16}
            width={73}
            height={46}
            rx={5}
            fill="#39B790"
            transform="rotate(25 74 16)"
          />
          <G transform="rotate(13 103 62)">
            <Rect x={65} y={42} width={75} height={44} rx={5} fill={ink} />
            <Rect x={64} y={40} width={75} height={44} rx={5} fill={lime} />
            <Rect
              x={69}
              y={45}
              width={65}
              height={34}
              strokeWidth={1}
              rx={4}
              fill="none"
            />
            <Circle cx={102} cy={62} r={12} fill={green} stroke="none" />
            <Circle cx={124} cy={62} r={3.3} fill={green} stroke="none" />
          </G>
          <Circle cx={80} cy={76} r={24} fill="#D68929" />
          <Circle cx={74} cy={76} r={23} fill="#FFDA89" />
          <Circle cx={74} cy={76} r={17} strokeWidth={1} fill="none" />
        </G>
        <SvgText
          x={64}
          y={82}
          fontWeight="bold"
          fontSize={18}
          fill={ink}
          transform="rotate(-16 74 76)"
        >
          Rp
        </SvgText>
        <Path
          fill={lime}
          d="M63 19L65 26L72 28L65 30L63 37L61 30L54 28L61 26Z"
        />
        <Path
          fill="#FFF4BE"
          d="M132 89L134 95L139 96L134 98L132 103L130 98L125 96L130 95Z M81 14L82 18L85 19L82 20L81 23L80 20L77 19L80 18Z"
        />
      </Svg>
    </View>
  );
}
export function Brand({ recovery = false }: { recovery?: boolean }) {
  const Icon = recovery ? KeyRound : Wallet;
  return (
    <View
      style={{
        height: 134,
        borderRadius: 20,
        backgroundColor: green,
        overflow: "hidden",
        justifyContent: "center",
        padding: 20,
        gap: 7,
      }}
    >
      <MoneyArt />
      <Icon size={27} color={lime} />
      <Txt color={white} size={28} bold>
        Catat Duit
      </Txt>
    </View>
  );
}
export function Logo() {
  return (
    <Svg width={34} height={32} viewBox="0 0 34 32">
      <Rect
        x={1}
        y={7}
        width={26}
        height={18}
        rx={5}
        fill={lime}
        stroke={green}
        transform="rotate(-13 1 7)"
      />
      <Rect x={0} y={8} width={34} height={23} rx={6} fill={green} />
      <Rect x={22} y={14} width={17} height={10} rx={5} fill={lime} />
      <Circle cx={27} cy={19} r={2} fill={green} />
    </Svg>
  );
}
