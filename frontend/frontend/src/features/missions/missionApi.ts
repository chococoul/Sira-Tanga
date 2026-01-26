import axios from "axios";
import { api } from "../../services/api";
import { IMission } from "../../type";



export function getMissions() {
    return new Promise<{ data: IMission[]; status: number }>((resolve, reject) => {
        axios
            .get(api + "/Accounting/account/list")
            .then((res: any) => {
                if (res.data) {
                    resolve({ data: res.data, status: res.status });
                }
            })
            .catch((error: any) => {
                reject(error);
            });
    });
}



// export function createAccountOperation(data: IAccountOperation) {
//     return new Promise<{ data: string; status: number }>((resolve, reject) => {
//         axios
//             .post(api + "/Accounting/account/accountOperation/create", data)
//             .then((res: any) => {
//                 if (res.data) {
//                     resolve({ data: res.data, status: res.status });
//                 }
//             })
//             .catch((error: any) => {
//                 console.error("error", error);
//                 reject(error);
//             });
//     });
// }

