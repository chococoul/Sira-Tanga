import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { RootState } from "../../app/store";
import { getLocations } from "./locationApi";
// import { IRegion } from "../../type";

export interface LocationState {
    LocationList: IRegion[];
    status: "pending" | "success" | "failed" | "";
    accountOperationsStatus: "pending" | "success" | "failed" | "";
}

const initialState: LocationState = {
    LocationList: [],
    status: "",
    accountOperationsStatus: "",
};


export const getLocationsAsync = createAsyncThunk(
    "Location/getLocations",
    async () => {
        const response = await getLocations();
        return response.data;   // now VALID
    }
);


export const LocationSlice = createSlice({
    name: "Location",
    initialState,
    reducers: {
        initializeActionStatus: (state) => {
            state.status = "";
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(getLocationsAsync.pending, (state) => {
                state.status = "pending";
            })
            .addCase(getLocationsAsync.fulfilled, (state, action) => {
                state.status = "success";
                state.LocationList = action.payload as any;
            })
            .addCase(getLocationsAsync.rejected, (state) => {
                state.status = "failed";
            })
    },
});

export const { initializeActionStatus } = LocationSlice.actions;
export const selectLocationList = (state: RootState) => state.location.LocationList;
export const selectLocationStatus = (state: RootState) => state.location.status;
export default LocationSlice.reducer;
