import React from "react";


import {
 View,
 StyleSheet,
 Pressable,
 Text,
} from "react-native";


import {
 router,
} from "expo-router";


import {
 Ionicons,
} from "@expo/vector-icons";


import RegisterForm from "../../components/auth/RegisterForm";


import {
 Theme,
} from "../../constants/theme";



export default function Register(){


return(

<View style={styles.container}>


<Pressable

style={styles.back}

onPress={()=>router.back()}

>

<Ionicons

name="arrow-back"

size={24}

color={Theme.colors.textPrimary}

/>


<Text style={styles.text}>
Back
</Text>


</Pressable>



<RegisterForm/>


</View>

);


}



const styles=StyleSheet.create({

container:{

flex:1,

justifyContent:"center",

padding:24,

backgroundColor:
Theme.colors.background,

},


back:{

position:"absolute",

top:60,

left:24,

flexDirection:"row",

alignItems:"center",

},


text:{

marginLeft:6,

fontSize:16,

}

});