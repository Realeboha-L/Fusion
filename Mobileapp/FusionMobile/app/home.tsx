import React from "react";


import {
 View,
 Text,
 StyleSheet,
} from "react-native";


import AppButton from "../components/common/AppButton";


import {
 useAuth,
} from "../context/AuthContext";


import {
 Theme,
} from "../constants/theme";



export default function Home(){


const {
 user,
 signOut,
}=useAuth();



return(

<View style={styles.container}>


<Text style={styles.title}>
Fusion Banking
</Text>



<Text style={styles.welcome}>

Welcome {user?.username ?? "User"}

</Text>



<Text style={styles.role}>

Role: {user?.role ?? "CUSTOMER"}

</Text>



<View style={styles.space}/>



<AppButton

title="Logout"

onPress={signOut}

/>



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


title:{

fontSize:32,

fontWeight:"700",

color:
Theme.colors.textPrimary,

},


welcome:{

fontSize:20,

marginTop:20,

},


role:{

marginTop:10,

color:
Theme.colors.textSecondary,

},


space:{

height:40,

}

});