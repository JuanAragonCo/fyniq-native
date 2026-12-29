import { ICategory } from "@/modules/categories/models";
import Carousel from 'react-native-reanimated-carousel';
import { Button } from "../ui/Button";
import { Text } from "../ui/Text";
import { CATEGORY_WIDTH } from "./const";
import { View } from "react-native";
import { appStyle } from "@/modules/common/consts/style";

interface CategoryCarouselProps {
  categories: ICategory[];
  onPress: (id : ICategory['id']) => void;
}
export function CategoryCarousel({ categories, onPress }: CategoryCarouselProps) {
  return (
    <Carousel
      style={{width: '100%'}}
      width={CATEGORY_WIDTH}
      height={appStyle.size.primitive.categoryRow}
      windowSize={-1}
      data={categories}
      renderItem={({ item }) => (
        <View className="pr-sm" style={{width: CATEGORY_WIDTH}}>
          <Button onPress={() => onPress(item.id)} style={{backgroundColor: item.color || '#fff'}} className="w-full">
            <Text>{item.name}</Text>
          </Button>
        </View>
      )}
    />
  );
}
