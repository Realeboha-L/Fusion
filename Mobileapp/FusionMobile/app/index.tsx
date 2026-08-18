import React from "react";


import {
 View,
 Text,
 ActivityIndicator,
 StyleSheet,
} from "react-native";


import {
 router,
} from "expo-router";


import {
 useAuth,
} from "../context/AuthContext";


import {
 Theme,
} from "../constants/theme";



export default function Index(){


const {
 token,
 loading,
}=useAuth();



React.useEffect(()=>{


if(!loading){


if(token){

 router.replace("/home");

}
else{

 router.replace("/auth/login");

}


}


},[loading,token]);



return(

<View style={styles.container}>


<Text style={styles.logo}>
Fusion
</Text>


<ActivityIndicator
size="large"
color={Theme.colors.primary}
/>


</View>

);


}



const styles=StyleSheet.create({

container:{

flex:1,

justifyContent:"center",

alignItems:"center",

backgroundColor:
Theme.colors.background,

},


logo:{

fontSize:40,

fontWeight:"700",

color:
Theme.colors.primary,

}

});